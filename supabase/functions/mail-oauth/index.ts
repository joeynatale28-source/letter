// Letter provider sign-in (Gmail / Outlook): start, callback, token exchange. Deployed with verify_jwt = false because the
// provider redirects the browser here without a Supabase token; "start" checks the owner's session itself, and the
// callback is bound to that session by a single-use, 10-minute state value with PKCE.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import {
  APP_URL, FORBIDDEN_SCOPE, OAUTH_CALLBACK, cors, json, providerConfig, requireOwner, serviceClient, tokenRequest, gmail, outlook,
} from '../_shared/mail.ts'

const rand = (n = 32) => { const b = new Uint8Array(n); crypto.getRandomValues(b); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const s256 = async (v: string) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const back = (params: Record<string, string>) => {
  const u = new URL(APP_URL); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v.slice(0, 400))
  return new Response(null, { status: 302, headers: { location: u.toString(), 'cache-control': 'no-store' } })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  const admin = serviceClient()

  // ---- 1. start: Letter (signed in as the owner) asks for the provider's consent URL ----
  if (req.method === 'POST') {
    const who = await requireOwner(req, admin); if (who.error) return who.error
    const body = await req.json().catch(() => ({}))
    const provider = body.provider === 'outlook' ? 'outlook' : body.provider === 'gmail' ? 'gmail' : null
    if (!provider) return json({ error: 'Pick Gmail or Outlook' }, 400)
    const cfg = providerConfig(provider)
    if (!cfg.id || !cfg.secret) return json({ error: (provider === 'gmail' ? 'Gmail' : 'Outlook') + ' is not set up on the server yet', setup: true }, 503)
    if (cfg.scopes.includes(FORBIDDEN_SCOPE)) return json({ error: 'Refusing a full-access scope' }, 500)
    const state = rand(), verifier = rand(48)
    await admin.from('mail_oauth_states').delete().lt('expires_at', new Date().toISOString())
    const { error } = await admin.from('mail_oauth_states').insert({ state, user_id: who.user!.id, provider, code_verifier: verifier })
    if (error) return json({ error: 'Could not start sign-in' }, 500)
    const u = new URL(cfg.authorize)
    u.searchParams.set('client_id', cfg.id); u.searchParams.set('redirect_uri', OAUTH_CALLBACK)
    u.searchParams.set('response_type', 'code'); u.searchParams.set('scope', cfg.scopes.join(' '))
    u.searchParams.set('state', state); u.searchParams.set('code_challenge', await s256(verifier)); u.searchParams.set('code_challenge_method', 'S256')
    if (provider === 'gmail') { u.searchParams.set('access_type', 'offline'); u.searchParams.set('prompt', 'consent'); u.searchParams.set('include_granted_scopes', 'false') }
    else { u.searchParams.set('response_mode', 'query'); u.searchParams.set('prompt', 'select_account') }
    if (typeof body.login_hint === 'string' && body.login_hint.includes('@')) u.searchParams.set('login_hint', body.login_hint.slice(0, 200))
    return json({ url: u.toString() })
  }

  // ---- 2. callback: the provider sends the browser back with ?code&state (or ?error) ----
  if (req.method !== 'GET') return new Response(null, { status: 405, headers: { allow: 'GET, POST, OPTIONS' } })
  const q = new URL(req.url).searchParams
  const state = q.get('state') || ''
  const { data: st } = state ? await admin.from('mail_oauth_states').delete().eq('state', state).select().maybeSingle() : { data: null }
  if (!st || new Date(st.expires_at) < new Date()) return back({ connect_error: 'That sign-in link expired. Try again.' })
  const provider = st.provider as 'gmail' | 'outlook'
  if (q.get('error')) {
    const desc = q.get('error_description') || q.get('error') || ''
    // Microsoft 365 school/work tenants that require IT approval: report it plainly, never work around it
    const admin_needed = /AADSTS65001|AADSTS90094|admin_consent|admin approval|needs admin|consent_required/i.test(desc)
    return back({ provider, connect_error: admin_needed ? 'admin_consent_required' : (q.get('error') === 'access_denied' ? 'You cancelled the sign-in.' : desc.slice(0, 200)) })
  }
  const code = q.get('code'); if (!code) return back({ provider, connect_error: 'The provider did not return a code.' })
  const tok = await tokenRequest(provider, { grant_type: 'authorization_code', code, redirect_uri: OAUTH_CALLBACK, code_verifier: st.code_verifier })
  if (!tok.ok) {
    const d = String(tok.data.error_description || tok.data.error || 'Token exchange failed')
    return back({ provider, connect_error: /AADSTS65001|AADSTS90094|admin/i.test(d) ? 'admin_consent_required' : d.slice(0, 200) })
  }
  const granted = String(tok.data.scope || '')
  if (granted.includes(FORBIDDEN_SCOPE)) return back({ provider, connect_error: 'Unexpected full-access scope; refused.' })
  if (!tok.data.refresh_token) return back({ provider, connect_error: 'No offline access was granted, so Letter could not stay signed in. Try again and allow all permissions.' })
  if (provider === 'gmail' && !/gmail\.modify/.test(granted)) return back({ provider, connect_error: 'Letter needs every Gmail permission on the consent screen. Try again and tick all boxes.' })
  const access = tok.data.access_token as string
  let profile: { email: string, name: string }
  try { profile = await (provider === 'gmail' ? gmail(access) : outlook(access)).profile() }
  catch (e) { return back({ provider, connect_error: 'Signed in, but the mailbox could not be read: ' + String((e as Error).message).slice(0, 150) }) }
  const { data: acct, error: upErr } = await admin.from('mail_accounts').upsert({
    user_id: st.user_id, provider, email: profile.email.toLowerCase(), display_name: profile.name, status: 'connected', last_error: null,
    scopes: granted.split(/\s+/).filter(Boolean), updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,provider,email' }).select('id').single()
  if (upErr || !acct) return back({ provider, connect_error: 'Could not save the account.' })
  const expires = Date.now() + (Number(tok.data.expires_in) || 3600) * 1000
  const { error: vErr } = await admin.rpc('letter_store_tokens', {
    p_account_id: acct.id, p_tokens: { access_token: access, refresh_token: tok.data.refresh_token, expires_at: expires }, p_expires_at: new Date(expires).toISOString(),
  })
  if (vErr) return back({ provider, connect_error: 'Could not store the sign-in securely.' })
  return back({ connected: provider, account: acct.id })
})
