// Letter mail API for Letter's own UI (the owner, signed in). The browser sends actions here; this function decrypts the
// provider token from Vault, refreshes it when needed, and calls Gmail / Microsoft Graph. Assistants (OAuth client tokens)
// are refused here: they use the MCP server, which can never send.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import {
  type Account, ReconnectError, cors, draftHash, json, people, providerFor, requireOwner, revokeAccount, serviceClient,
} from '../_shared/mail.ts'

const str = (v: unknown, max = 500) => typeof v === 'string' ? v.slice(0, max) : ''

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST, OPTIONS', ...cors } })
  const admin = serviceClient()
  const who = await requireOwner(req, admin); if (who.error) return who.error
  const uid = who.user!.id
  const raw = await req.text(); if (raw.length > 5_000_000) return json({ error: 'Request too large' }, 413)
  let b: Record<string, any>; try { b = JSON.parse(raw) } catch { return json({ error: 'JSON required' }, 400) }
  const action = str(b.action, 40)

  const loadAccount = async (): Promise<Account> => {
    const { data } = await admin.from('mail_accounts').select('id,user_id,provider,email,status').eq('id', str(b.account_id, 64)).eq('user_id', uid).maybeSingle()
    if (!data) throw Error('Unknown account')
    return data as Account
  }

  try {
    if (action === 'accounts') {
      const { data } = await admin.from('mail_accounts')
        .select('id,provider,email,display_name,avatar_url,status,last_error,last_sync_at,last_refresh_at,token_expires_at,connected_at')
        .eq('user_id', uid).neq('status', 'disconnected').order('connected_at')
      return json({ accounts: data || [] })
    }
    if (action === 'revoke_all') {   // danger zone: every provider token, at once
      const { data } = await admin.from('mail_accounts').select('id,user_id,provider,email,status').eq('user_id', uid)
      for (const a of (data || []) as Account[]) {
        await revokeAccount(admin, a)
        await admin.from('mail_accounts').update({ status: 'disconnected', updated_at: new Date().toISOString() }).eq('id', a.id)
      }
      return json({ revoked: (data || []).length })
    }

    const acct = await loadAccount()
    if (action === 'disconnect') {
      await revokeAccount(admin, acct)
      await admin.from('mail_accounts').delete().eq('id', acct.id)
      return json({ disconnected: true })
    }
    if (acct.status === 'disconnected') throw new ReconnectError()
    const p = await providerFor(admin, acct)

    if (action === 'folders') return json({ folders: await p.folders() })
    if (action === 'list') {
      const r = await p.list({ folder: str(b.folder, 200) || 'inbox', query: str(b.query, 300), max: Number(b.max) || 30, pageToken: str(b.pageToken, 2000) })
      if ((b.folder || 'inbox') === 'inbox' && !b.query && !b.pageToken) await admin.from('mail_accounts').update({ last_sync_at: new Date().toISOString() }).eq('id', acct.id)
      return json(r)
    }
    if (action === 'get') return json({ message: await p.get(str(b.id, 300)) })
    if (action === 'modify') {
      const op = str(b.op, 20)
      if (!['read', 'unread', 'star', 'unstar', 'archive', 'trash', 'untrash', 'label', 'unlabel', 'move'].includes(op)) return json({ error: 'Unknown change' }, 400)
      await p.modify(str(b.id, 300), op, str(b.value, 200))
      return json({ ok: true })
    }
    const outgoing = () => ({ to: people(b.to), cc: people(b.cc), bcc: people(b.bcc), subject: str(b.subject, 900), html: str(b.html, 4_000_000), replyTo: str(b.reply_to, 300) || undefined })
    if (action === 'save_draft') {
      let draftId = str(b.draft_id, 300) || undefined
      if (draftId && b.draft_is_message) draftId = (await p.draftIdForMessage(draftId)) || undefined
      return json(await p.saveDraft(outgoing(), draftId))
    }
    if (action === 'discard_draft') {
      let draftId = str(b.draft_id, 300)
      if (b.draft_is_message) draftId = (await p.draftIdForMessage(draftId)) || ''
      if (draftId) await p.discardDraft(draftId)
      return json({ ok: true })
    }
    if (action === 'send') {
      const o = outgoing()
      if (!o.to.length) return json({ error: 'Add at least one recipient' }, 400)
      let draftId = str(b.draft_id, 300)
      if (draftId && b.draft_is_message) draftId = (await p.draftIdForMessage(draftId)) || ''
      if (draftId) { await p.saveDraft(o, draftId); return json(await p.sendDraft(draftId)) }
      return json(await p.send(o))
    }
    // ---- send approvals: Joey reviews the draft an assistant prepared, then sends THAT exact message ----
    if (action === 'review_send' || action === 'approve_send') {
      const { data: rq } = await admin.from('mcp_send_requests').select('*').eq('id', str(b.request_id, 64)).eq('user_id', uid).eq('account_id', acct.id).maybeSingle()
      if (!rq) return json({ error: 'Unknown request' }, 404)
      if (rq.status !== 'pending') return json({ error: 'This request was already handled' }, 409)
      const draft = await p.getDraft(rq.draft_id)
      const hash = await draftHash(draft)
      if (action === 'review_send') return json({ draft, hash })
      if (str(b.hash, 80) !== hash) return json({ error: 'The draft changed since you reviewed it. Review it again.' }, 409)
      const sent = await p.sendDraft(rq.draft_id)
      await admin.from('mcp_send_requests').update({ status: 'sent', sent_message_id: sent.id || null, decided_at: new Date().toISOString() }).eq('id', rq.id)
      return json({ sent: true })
    }
    return json({ error: 'Unknown action' }, 400)
  } catch (e) {
    if (e instanceof ReconnectError) return json({ error: e.message, reconnect: true, account_id: str(b.account_id, 64) }, 409)
    return json({ error: String((e as Error)?.message || 'Mail request failed').slice(0, 300) }, 502)
  }
})
