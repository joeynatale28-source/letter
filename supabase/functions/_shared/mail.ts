// Letter mail plumbing shared by the Edge Functions (mail, mail-oauth, mcp).
// Provider tokens live in Supabase Vault and are decrypted only here, at the moment of use, with the service role.
// The browser never holds a provider token and never calls Gmail or Microsoft Graph directly.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'

export const env = (k: string, fallback = '') => Deno.env.get(k) ?? fallback
export const SUPABASE_URL = env('SUPABASE_URL')
export const APP_URL = env('LETTER_APP_URL', 'https://joeynatale28-source.github.io/letter/')
export const OAUTH_CALLBACK = SUPABASE_URL.replace(/\/$/, '') + '/functions/v1/mail-oauth'

// Gmail: never https://mail.google.com/ (the only scope that allows permanent delete). Letter only trashes.
export const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.send',
]
export const OUTLOOK_SCOPES = ['offline_access', 'Mail.Read', 'Mail.ReadWrite', 'Mail.Send', 'User.Read']
export const FORBIDDEN_SCOPE = 'https://mail.google.com/'

export function serviceClient(): SupabaseClient {
  const key = env('SUPABASE_SERVICE_ROLE_KEY')
  if (!SUPABASE_URL || !key) throw Error('Server is missing its Supabase configuration')
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export class ReconnectError extends Error {
  constructor(msg = 'This account needs to be reconnected') { super(msg); this.name = 'ReconnectError' }
}

export type Account = { id: string, user_id: string, provider: 'gmail' | 'outlook', email: string, status: string }
type Tokens = { access_token: string, refresh_token?: string, expires_at: number }

const msTenant = () => env('MS_TENANT', 'common')
export const providerConfig = (p: 'gmail' | 'outlook') => p === 'gmail'
  ? { id: env('GOOGLE_CLIENT_ID'), secret: env('GOOGLE_CLIENT_SECRET'),
      authorize: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token', scopes: GMAIL_SCOPES }
  : { id: env('MS_CLIENT_ID'), secret: env('MS_CLIENT_SECRET'),
      authorize: `https://login.microsoftonline.com/${msTenant()}/oauth2/v2.0/authorize`,
      token: `https://login.microsoftonline.com/${msTenant()}/oauth2/v2.0/token`, scopes: OUTLOOK_SCOPES }

export async function tokenRequest(p: 'gmail' | 'outlook', body: Record<string, string>) {
  const cfg = providerConfig(p)
  if (!cfg.id || !cfg.secret) throw Error((p === 'gmail' ? 'Gmail' : 'Outlook') + ' is not set up on the server yet')
  const form = new URLSearchParams({ client_id: cfg.id, client_secret: cfg.secret, ...body })
  if (p === 'outlook') form.set('scope', cfg.scopes.join(' '))
  const r = await fetch(cfg.token, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: form })
  const j = await r.json().catch(() => ({}))
  return { ok: r.ok, status: r.status, data: j as Record<string, any> }
}

/** Valid access token for an account. Refreshes server-side (and saves the new token) before it expires.
 *  A refresh token that the provider rejected marks the account "reconnect" so Settings shows it; never a silent empty inbox. */
export async function accessToken(admin: SupabaseClient, acct: Account): Promise<string> {
  const { data: tok, error } = await admin.rpc('letter_read_tokens', { p_account_id: acct.id })
  if (error) throw Error('Could not read the stored sign-in')
  const t = tok as Tokens | null
  if (!t?.access_token) { await admin.rpc('letter_mark_reconnect', { p_account_id: acct.id, p_error: 'No stored sign-in' }); throw new ReconnectError() }
  if (t.expires_at && t.expires_at - Date.now() > 120_000) return t.access_token
  if (!t.refresh_token) { await admin.rpc('letter_mark_reconnect', { p_account_id: acct.id, p_error: 'No refresh token' }); throw new ReconnectError() }
  const r = await tokenRequest(acct.provider, { grant_type: 'refresh_token', refresh_token: t.refresh_token })
  if (!r.ok) {
    // invalid_grant = revoked at myaccount.google.com / account.microsoft.com, password change, or expiry: needs Joey
    if (r.data.error === 'invalid_grant' || r.status === 400 || r.status === 401) {
      await admin.rpc('letter_mark_reconnect', { p_account_id: acct.id, p_error: String(r.data.error_description || r.data.error || 'Sign-in expired').slice(0, 300) })
      throw new ReconnectError()
    }
    throw Error('The mail provider did not answer. Try again in a moment.')   // transient: keep the account connected
  }
  const next: Tokens = {
    access_token: r.data.access_token,
    refresh_token: r.data.refresh_token || t.refresh_token,   // Google keeps the old one; Microsoft rotates it
    expires_at: Date.now() + (Number(r.data.expires_in) || 3600) * 1000,
  }
  const { error: saveErr } = await admin.rpc('letter_store_tokens', { p_account_id: acct.id, p_tokens: next, p_expires_at: new Date(next.expires_at).toISOString() })
  if (saveErr) throw Error('Could not save the refreshed sign-in')
  return next.access_token
}

// ------------------------------------------------------------------ normalized shapes
export type Person = { name: string, email: string }
export type Msg = {
  id: string, threadId?: string, folder: string, labels: string[], unread: boolean, starred: boolean,
  from: Person, to: Person[], cc: Person[], subject: string, snippet: string, date: string,
  hasAttachments: boolean, attachments: { name: string, size: number }[], body?: string, messageIdHeader?: string,
}
export type Folder = { id: string, name: string, system: boolean, unread: number, total: number }
export const SYSTEM_FOLDERS = ['inbox', 'starred', 'sent', 'drafts', 'archive', 'spam', 'trash', 'all']

const parseAddr = (s: string): Person => {
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(s || '')
  if (m) return { name: m[1].trim() || m[2].trim(), email: m[2].trim() }
  const e = (s || '').trim(); return { name: e, email: e }
}
// split on commas that are not inside quotes
const parseList = (s: string): Person[] => (s || '').match(/("[^"]*"|[^,])+/g)?.map(parseAddr).filter(p => p.email) || []
const b64url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64url = (s: string) => { try { return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))) } catch { return '' } }
const encHeader = (s: string) => /^[\x20-\x7e]*$/.test(s) ? s : '=?UTF-8?B?' + btoa(unescape(encodeURIComponent(s))) + '?='
const fmtPeople = (xs: Person[]) => xs.map(p => p.name && p.name !== p.email ? `${encHeader(p.name)} <${p.email}>` : p.email).join(', ')
const cleanEmail = (e: string) => { const v = String(e || '').trim(); if (!/^[^\s@<>,"]+@[^\s@<>,"]+\.[^\s@<>,"]+$/.test(v)) throw Error('Invalid address: ' + v.slice(0, 80)); return v }
export const people = (v: unknown): Person[] => {
  const arr: any[] = Array.isArray(v) ? v : parseList(String(v || '').replace(/;/g, ','))
  return arr.map((x: any) => typeof x === 'string' ? parseAddr(x) : { name: String(x?.name || ''), email: String(x?.email || '') })
    .filter(p => p.email.trim()).map(p => ({ name: p.name || p.email, email: cleanEmail(p.email) }))
}
export type Outgoing = { to: Person[], cc?: Person[], bcc?: Person[], subject: string, html: string, replyTo?: string }

export async function sha256(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('')
}
export const draftHash = (d: { to: Person[], cc: Person[], bcc?: Person[], subject: string, body?: string }) =>
  sha256(JSON.stringify([d.to.map(p => p.email), d.cc.map(p => p.email), (d.bcc || []).map(p => p.email), d.subject, d.body || '']))
export const htmlToText = (h: string) => (h || '')
  .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|tr|h\d)>/gi, '\n')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim()

async function api(token: string, url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json', ...(init.headers || {}) } })
  if (r.status === 401) throw new ReconnectError()
  if (r.status === 204 || r.status === 202) return null
  const j = await r.json().catch(() => null)
  if (!r.ok) throw Error(String(j?.error?.message || `Mail provider error ${r.status}`).slice(0, 300))
  return j
}

// ------------------------------------------------------------------ Gmail
const G = 'https://gmail.googleapis.com/gmail/v1/users/me'
const GMAIL_FOLDER: Record<string, { labelIds?: string, q?: string }> = {
  inbox: { labelIds: 'INBOX' }, starred: { labelIds: 'STARRED' }, sent: { labelIds: 'SENT' }, drafts: { labelIds: 'DRAFT' },
  spam: { labelIds: 'SPAM' }, trash: { labelIds: 'TRASH' }, all: {},
  archive: { q: '-in:inbox -in:spam -in:trash -in:drafts -in:sent' },
}
const gFolderOf = (labels: string[]) => labels.includes('TRASH') ? 'trash' : labels.includes('SPAM') ? 'spam' : labels.includes('DRAFT') ? 'drafts'
  : labels.includes('INBOX') ? 'inbox' : labels.includes('SENT') ? 'sent' : 'archive'
function gNormalize(m: any): Msg {
  const h: Record<string, string> = {}
  for (const x of m.payload?.headers || []) h[x.name.toLowerCase()] = x.value
  const labels: string[] = m.labelIds || []
  const atts: { name: string, size: number }[] = []
  const walk = (p: any) => { if (!p) return; if (p.filename) atts.push({ name: p.filename, size: p.body?.size || 0 }); (p.parts || []).forEach(walk) }
  walk(m.payload)
  return {
    id: m.id, threadId: m.threadId, folder: gFolderOf(labels), labels: labels.filter(l => /^Label_/.test(l)),
    unread: labels.includes('UNREAD'), starred: labels.includes('STARRED'),
    from: parseAddr(h.from || ''), to: parseList(h.to || ''), cc: parseList(h.cc || ''), subject: h.subject || '(no subject)',
    snippet: (m.snippet || '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
    date: new Date(Number(m.internalDate) || Date.parse(h.date || '') || Date.now()).toISOString(),
    hasAttachments: atts.length > 0, attachments: atts, messageIdHeader: h['message-id'],
  }
}
function gBody(payload: any): string {
  let html = '', text = ''
  const walk = (p: any) => {
    if (!p) return
    if (p.mimeType === 'text/html' && p.body?.data && !html) html = unb64url(p.body.data)
    else if (p.mimeType === 'text/plain' && p.body?.data && !text) text = unb64url(p.body.data)
    ;(p.parts || []).forEach(walk)
  }
  walk(payload)
  if (html) return html
  return text.split(/\n/).map(l => l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')).join('<br>')
}
function rfc822(o: Outgoing & { from?: string, inReplyTo?: string }) {
  const lines = [
    o.from ? 'From: ' + o.from : '',
    'To: ' + fmtPeople(o.to),
    o.cc?.length ? 'Cc: ' + fmtPeople(o.cc) : '',
    o.bcc?.length ? 'Bcc: ' + fmtPeople(o.bcc) : '',
    'Subject: ' + encHeader(o.subject || ''),
    o.inReplyTo ? 'In-Reply-To: ' + o.inReplyTo : '', o.inReplyTo ? 'References: ' + o.inReplyTo : '',
    'MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
    btoa(unescape(encodeURIComponent(o.html || ''))).replace(/.{76}/g, '$&\r\n'),
  ].filter((l, i, a) => l !== '' || i === a.length - 2)
  return b64url(lines.join('\r\n'))
}

export function gmail(token: string) {
  const labelCache: { list?: any[] } = {}
  const labels = async () => labelCache.list ||= ((await api(token, G + '/labels'))?.labels || [])
  const labelId = async (nameOrId: string) => {
    const all = await labels()
    const l = all.find((x: any) => x.id === nameOrId) || all.find((x: any) => String(x.name).toLowerCase() === String(nameOrId).toLowerCase())
    if (!l) throw Error('No label named ' + String(nameOrId).slice(0, 60))
    return l.id as string
  }
  const getMeta = (id: string) => api(token, `${G}/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Cc&metadataHeaders=Subject&metadataHeaders=Date&metadataHeaders=Message-ID`)
  const replyInfo = async (id?: string) => {
    if (!id) return {}
    const m = gNormalize(await getMeta(id)); return { threadId: m.threadId, inReplyTo: m.messageIdHeader }
  }
  const self = {
    async profile() {
      const p = await api(token, G + '/profile')
      let name = ''
      try { const s = await api(token, G + '/settings/sendAs'); name = (s?.sendAs || []).find((x: any) => x.isPrimary)?.displayName || '' } catch { /* optional */ }
      return { email: p.emailAddress as string, name: name || p.emailAddress }
    },
    async folders(): Promise<Folder[]> {
      const all = await labels()
      const want = ['INBOX', 'SENT', 'DRAFT', 'SPAM', 'TRASH', 'STARRED']
      const user = all.filter((l: any) => l.type === 'user').slice(0, 40)
      const pick = [...all.filter((l: any) => want.includes(l.id)), ...user]
      const full = await Promise.all(pick.map((l: any) => api(token, `${G}/labels/${l.id}`).catch(() => l)))
      const sysName: Record<string, string> = { INBOX: 'inbox', SENT: 'sent', DRAFT: 'drafts', SPAM: 'spam', TRASH: 'trash', STARRED: 'starred' }
      return full.map((l: any) => ({ id: sysName[l.id] || l.id, name: l.name, system: !!sysName[l.id], unread: l.messagesUnread || 0, total: l.messagesTotal || 0 }))
    },
    async list({ folder = 'inbox', query = '', max = 30, pageToken = '' }: { folder?: string, query?: string, max?: number, pageToken?: string }) {
      const u = new URL(G + '/messages')
      const f = GMAIL_FOLDER[folder] || (folder ? { labelIds: await labelId(folder) } : {})
      if (f.labelIds) u.searchParams.set('labelIds', f.labelIds)
      const q = [f.q, query].filter(Boolean).join(' ')
      if (q) u.searchParams.set('q', q)
      if (folder === 'trash' || folder === 'spam') u.searchParams.set('includeSpamTrash', 'true')
      u.searchParams.set('maxResults', String(Math.min(Math.max(1, max | 0 || 30), 50)))
      if (pageToken) u.searchParams.set('pageToken', pageToken)
      const r = await api(token, u.toString())
      const ids: string[] = (r?.messages || []).map((m: any) => m.id)
      const msgs = (await Promise.all(ids.map(id => getMeta(id).catch(() => null)))).filter(Boolean).map(gNormalize)
      return { messages: msgs, nextPageToken: r?.nextPageToken || null }
    },
    async get(id: string): Promise<Msg> {
      const m = await api(token, `${G}/messages/${encodeURIComponent(id)}?format=full`)
      return { ...gNormalize(m), body: gBody(m.payload) }
    },
    async modify(id: string, op: string, value?: string) {
      const mid = encodeURIComponent(id)
      const mod = (add: string[], remove: string[]) => api(token, `${G}/messages/${mid}/modify`, { method: 'POST', body: JSON.stringify({ addLabelIds: add, removeLabelIds: remove }) })
      if (op === 'read') return mod([], ['UNREAD'])
      if (op === 'unread') return mod(['UNREAD'], [])
      if (op === 'star') return mod(['STARRED'], [])
      if (op === 'unstar') return mod([], ['STARRED'])
      if (op === 'archive') return mod([], ['INBOX'])
      if (op === 'trash') return api(token, `${G}/messages/${mid}/trash`, { method: 'POST' })      // recoverable for 30 days
      if (op === 'untrash') return api(token, `${G}/messages/${mid}/untrash`, { method: 'POST' })
      if (op === 'label') return mod([await labelId(String(value))], [])
      if (op === 'unlabel') return mod([], [await labelId(String(value))])
      if (op === 'move') {
        const to = String(value || '')
        if (to === 'inbox') return mod(['INBOX'], ['SPAM', 'TRASH'])
        if (to === 'archive') return mod([], ['INBOX', 'SPAM'])
        if (to === 'spam') return mod(['SPAM'], ['INBOX'])
        if (to === 'trash') return api(token, `${G}/messages/${mid}/trash`, { method: 'POST' })
        return mod([await labelId(to)], ['INBOX'])
      }
      throw Error('Unknown change')
    },
    async saveDraft(o: Outgoing, draftId?: string) {
      const me = await self.profile()
      const ri: any = await replyInfo(o.replyTo)
      const message = { raw: rfc822({ ...o, from: me.email, inReplyTo: ri.inReplyTo }), ...(ri.threadId ? { threadId: ri.threadId } : {}) }
      const r = draftId
        ? await api(token, `${G}/drafts/${encodeURIComponent(draftId)}`, { method: 'PUT', body: JSON.stringify({ id: draftId, message }) })
        : await api(token, `${G}/drafts`, { method: 'POST', body: JSON.stringify({ message }) })
      return { id: r.id as string, messageId: r.message?.id as string }
    },
    async getDraft(draftId: string) {
      const d = await api(token, `${G}/drafts/${encodeURIComponent(draftId)}?format=full`)
      const m = gNormalize(d.message); const h: Record<string, string> = {}
      for (const x of d.message.payload?.headers || []) h[x.name.toLowerCase()] = x.value
      return { id: d.id as string, messageId: d.message.id as string, to: m.to, cc: m.cc, bcc: parseList(h.bcc || ''), subject: m.subject, body: gBody(d.message.payload) }
    },
    async sendDraft(draftId: string) {
      const r = await api(token, `${G}/drafts/send`, { method: 'POST', body: JSON.stringify({ id: draftId }) })
      return { id: r.id as string }
    },
    async send(o: Outgoing) {
      const me = await self.profile()
      const ri: any = await replyInfo(o.replyTo)
      const r = await api(token, `${G}/messages/send`, { method: 'POST', body: JSON.stringify({ raw: rfc822({ ...o, from: me.email, inReplyTo: ri.inReplyTo }), ...(ri.threadId ? { threadId: ri.threadId } : {}) }) })
      return { id: r.id as string }
    },
    async discardDraft(draftId: string) {      // trash the draft's message (recoverable), never a permanent delete
      const d = await api(token, `${G}/drafts/${encodeURIComponent(draftId)}?format=minimal`)
      return api(token, `${G}/messages/${d.message.id}/trash`, { method: 'POST' })
    },
    async draftIdForMessage(messageId: string) {
      let page = ''
      for (let i = 0; i < 5; i++) {
        const r = await api(token, `${G}/drafts?maxResults=100${page ? '&pageToken=' + page : ''}`)
        const hit = (r?.drafts || []).find((d: any) => d.message?.id === messageId)
        if (hit) return hit.id as string
        if (!r?.nextPageToken) break; page = r.nextPageToken
      }
      return null
    },
  }
  return self
}

// ------------------------------------------------------------------ Outlook (Microsoft Graph)
const M = 'https://graph.microsoft.com/v1.0/me'
const WK: Record<string, string> = { inbox: 'inbox', sent: 'sentitems', drafts: 'drafts', spam: 'junkemail', trash: 'deleteditems', archive: 'archive' }
const SELECT = 'id,conversationId,subject,from,toRecipients,ccRecipients,receivedDateTime,isRead,flag,hasAttachments,bodyPreview,parentFolderId,categories,internetMessageId,isDraft'
const gp = (r: any): Person => ({ name: r?.emailAddress?.name || r?.emailAddress?.address || '', email: r?.emailAddress?.address || '' })
const rcp = (xs: Person[] = []) => xs.map(p => ({ emailAddress: { address: p.email, name: p.name } }))

export function outlook(token: string) {
  let wkIds: Record<string, string> | null = null
  const folderIds = async () => {
    if (wkIds) return wkIds
    const out: Record<string, string> = {}
    await Promise.all(Object.entries(WK).map(async ([k, wk]) => { try { const f = await api(token, `${M}/mailFolders/${wk}?$select=id`); out[f.id] = k } catch { /* archive may not exist */ } }))
    return wkIds = out
  }
  const norm = async (m: any): Promise<Msg> => {
    const ids = await folderIds()
    return {
      id: m.id, threadId: m.conversationId, folder: ids[m.parentFolderId] || (m.isDraft ? 'drafts' : 'folder:' + m.parentFolderId),
      labels: m.categories || [], unread: !m.isRead, starred: m.flag?.flagStatus === 'flagged',
      from: gp(m.from), to: (m.toRecipients || []).map(gp), cc: (m.ccRecipients || []).map(gp), subject: m.subject || '(no subject)',
      snippet: m.bodyPreview || '', date: m.receivedDateTime || new Date().toISOString(),
      hasAttachments: !!m.hasAttachments, attachments: (m.attachments || []).map((a: any) => ({ name: a.name, size: a.size || 0 })),
      messageIdHeader: m.internetMessageId,
    }
  }
  const dest = (to: string) => WK[to] || to
  const draftBody = (o: Outgoing) => ({ subject: o.subject || '', body: { contentType: 'HTML', content: o.html || '' }, toRecipients: rcp(o.to), ccRecipients: rcp(o.cc), bccRecipients: rcp(o.bcc) })
  const self = {
    async profile() {
      const p = await api(token, `${M}?$select=displayName,mail,userPrincipalName`)
      return { email: (p.mail || p.userPrincipalName) as string, name: (p.displayName || p.mail || p.userPrincipalName) as string }
    },
    async folders(): Promise<Folder[]> {
      const ids = await folderIds()
      const r = await api(token, `${M}/mailFolders?$top=60&$select=id,displayName,unreadItemCount,totalItemCount`)
      return (r?.value || []).filter((f: any) => !/^(Outbox|Conversation History|Sync Issues)/i.test(f.displayName))
        .map((f: any) => ({ id: ids[f.id] || f.id, name: f.displayName, system: !!ids[f.id], unread: f.unreadItemCount || 0, total: f.totalItemCount || 0 }))
    },
    async list({ folder = 'inbox', query = '', max = 30, pageToken = '' }: { folder?: string, query?: string, max?: number, pageToken?: string }) {
      if (pageToken && !pageToken.startsWith(M.replace('/me', ''))) throw Error('Bad page token')
      let url = pageToken
      if (!url) {
        const top = Math.min(Math.max(1, max | 0 || 30), 50)
        const base = folder === 'all' || folder === 'starred' ? `${M}/messages` : `${M}/mailFolders/${encodeURIComponent(dest(folder))}/messages`
        const u = new URL(base)
        u.searchParams.set('$top', String(top)); u.searchParams.set('$select', SELECT)
        if (query) u.searchParams.set('$search', '"' + query.replace(/"/g, '') + '"')
        else u.searchParams.set('$orderby', 'receivedDateTime desc')
        if (folder === 'starred' && !query) u.searchParams.set('$filter', "flag/flagStatus eq 'flagged'")
        url = u.toString()
      }
      const r = await api(token, url, query ? { headers: { ConsistencyLevel: 'eventual' } } : {})
      return { messages: await Promise.all((r?.value || []).map(norm)), nextPageToken: r?.['@odata.nextLink'] || null }
    },
    async get(id: string): Promise<Msg> {
      const m = await api(token, `${M}/messages/${encodeURIComponent(id)}?$select=${SELECT},body&$expand=attachments($select=name,size)`)
      const n = await norm(m)
      const body = m.body?.contentType === 'html' ? m.body.content
        : String(m.body?.content || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
      return { ...n, body }
    },
    async modify(id: string, op: string, value?: string) {
      const u = `${M}/messages/${encodeURIComponent(id)}`
      const patch = (b: unknown) => api(token, u, { method: 'PATCH', body: JSON.stringify(b) })
      const move = (to: string) => api(token, u + '/move', { method: 'POST', body: JSON.stringify({ destinationId: dest(to) }) })
      if (op === 'read') return patch({ isRead: true })
      if (op === 'unread') return patch({ isRead: false })
      if (op === 'star') return patch({ flag: { flagStatus: 'flagged' } })
      if (op === 'unstar') return patch({ flag: { flagStatus: 'notFlagged' } })
      if (op === 'archive') return move('archive')
      if (op === 'trash') return move('trash')        // Deleted Items: recoverable, never a permanent delete
      if (op === 'untrash') return move('inbox')
      if (op === 'move') return move(String(value || 'inbox'))
      if (op === 'label' || op === 'unlabel') {
        const m = await api(token, u + '?$select=categories'); const cats: string[] = m.categories || []
        const v = String(value || '').trim(); if (!v) throw Error('Pick a label')
        return patch({ categories: op === 'label' ? [...new Set([...cats, v])] : cats.filter(c => c !== v) })
      }
      throw Error('Unknown change')
    },
    async saveDraft(o: Outgoing, draftId?: string) {
      if (draftId) { await api(token, `${M}/messages/${encodeURIComponent(draftId)}`, { method: 'PATCH', body: JSON.stringify(draftBody(o)) }); return { id: draftId, messageId: draftId } }
      if (o.replyTo) {
        const d = await api(token, `${M}/messages/${encodeURIComponent(o.replyTo)}/createReply`, { method: 'POST', body: '{}' })
        await api(token, `${M}/messages/${d.id}`, { method: 'PATCH', body: JSON.stringify(draftBody(o)) })
        return { id: d.id as string, messageId: d.id as string }
      }
      const d = await api(token, `${M}/messages`, { method: 'POST', body: JSON.stringify(draftBody(o)) })
      return { id: d.id as string, messageId: d.id as string }
    },
    async getDraft(draftId: string) {
      const m = await api(token, `${M}/messages/${encodeURIComponent(draftId)}?$select=id,subject,toRecipients,ccRecipients,bccRecipients,body,isDraft`)
      if (!m.isDraft) throw Error('That message is not a draft')
      return { id: m.id as string, messageId: m.id as string, to: (m.toRecipients || []).map(gp), cc: (m.ccRecipients || []).map(gp), bcc: (m.bccRecipients || []).map(gp), subject: m.subject || '', body: m.body?.content || '' }
    },
    async sendDraft(draftId: string) { await api(token, `${M}/messages/${encodeURIComponent(draftId)}/send`, { method: 'POST' }); return { id: draftId } },
    async send(o: Outgoing) {
      if (o.replyTo) { const d = await self.saveDraft(o); return self.sendDraft(d.id) }
      await api(token, `${M}/sendMail`, { method: 'POST', body: JSON.stringify({ message: draftBody(o), saveToSentItems: true }) })
      return { id: '' }
    },
    async discardDraft(draftId: string) { return api(token, `${M}/messages/${encodeURIComponent(draftId)}/move`, { method: 'POST', body: JSON.stringify({ destinationId: 'deleteditems' }) }) },
    async draftIdForMessage(messageId: string) { return messageId },
  }
  return self
}

export type Provider = ReturnType<typeof gmail> | ReturnType<typeof outlook>
export async function providerFor(admin: SupabaseClient, acct: Account): Promise<Provider> {
  const t = await accessToken(admin, acct)
  return acct.provider === 'gmail' ? gmail(t) : outlook(t)
}

/** Revoke at the provider (Google supports it; Microsoft has no per-token revoke for delegated apps) and erase from Vault. */
export async function revokeAccount(admin: SupabaseClient, acct: Account) {
  if (acct.provider === 'gmail') {
    try {
      const { data } = await admin.rpc('letter_read_tokens', { p_account_id: acct.id })
      const t = (data as Tokens | null)?.refresh_token || (data as Tokens | null)?.access_token
      if (t) await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: t }) })
    } catch { /* still erase locally */ }
  }
  const { error } = await admin.rpc('letter_delete_tokens', { p_account_id: acct.id })
  if (error) throw Error('Could not erase the stored sign-in')
}

export const json = (data: unknown, status = 200, extra: Record<string, string> = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors, ...extra },
})
export const cors: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type, apikey, x-client-info',
  'access-control-allow-methods': 'POST, OPTIONS',
}
export const decodeJwt = (token: string) => {
  try { const p = token.split('.')[1]; return JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/'))) } catch { return {} }
}

/** Letter's own UI only: a real signed-in owner session, never an OAuth (MCP) client token. */
export async function requireOwner(req: Request, admin: SupabaseClient) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim()
  if (!token) return { error: json({ error: 'Sign in to Letter first' }, 401) }
  const { data, error } = await admin.auth.getUser(token)   // validates the token; never trust a JWT payload alone
  if (error || !data.user) return { error: json({ error: 'Sign in to Letter again' }, 401) }
  const claims = decodeJwt(token)
  if (claims.client_id) return { error: json({ error: 'Assistants cannot use this endpoint' }, 403) }
  if (claims.sub !== data.user.id) return { error: json({ error: 'Sign in to Letter again' }, 401) }
  const { data: owner } = await admin.from('letter_owners').select('user_id').eq('user_id', data.user.id).maybeSingle()
  if (!owner) return { error: json({ error: 'Only the owner can use Letter mail' }, 403) }
  return { user: data.user }
}
