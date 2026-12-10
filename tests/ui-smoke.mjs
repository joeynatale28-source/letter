// UI smoke test with a mocked Supabase backend (no real mail, no network to Supabase).
// Run: node tests/ui-smoke.mjs   (needs Playwright; set VENDOR=/path/to/node_modules to serve the CDN scripts locally)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const VENDOR = process.env.VENDOR;
const SUPA = 'https://ojgyapkemxsinqvvhcvu.supabase.co';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://127.0.0.1:${server.address().port}/`;
let failures = 0;
const check = (ok, name) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) failures++; };

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const UID = '11111111-1111-4111-8111-111111111111', ACCT = '22222222-2222-4222-8222-222222222222';
const fakeJwt = b64({ alg: 'HS256' }) + '.' + b64({ sub: UID, exp: 4102444800, role: 'authenticated', email: 'owner@letter.test' }) + '.sig';
const user = { id: UID, email: 'owner@letter.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-12-01T00:00:00Z' };
const banners = [{ id: 'b1', body: 'Scheduled maintenance tonight', color: '#E0AE57', link: 'https://example.com/status', updated_at: '2026-12-10T00:00:00Z' }];

async function setup(page, { signedIn }) {
  const calls = [];
  page.on('pageerror', e => calls.push({ pageerror: e.message }));
  if (VENDOR) {
    await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@*/dist/umd/supabase.min.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(VENDOR, '@supabase/supabase-js/dist/umd/supabase.js')) }));
    await page.route('https://cdn.jsdelivr.net/npm/dompurify@*/dist/purify.min.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(VENDOR, 'dompurify/dist/purify.min.js')) }));
  }
  await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));
  await page.route(SUPA + '/**', async route => {
    const req = route.request(), url = new URL(req.url()), body = req.postDataJSON?.() ?? null;
    const authed = /Bearer /.test(req.headers()['authorization'] || '') && (req.headers()['authorization'] || '').includes(fakeJwt.slice(0, 20));
    calls.push({ path: url.pathname, body, authed });
    const json = (d, s = 200) => route.fulfill({ status: s, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(d) });
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (url.pathname === '/auth/v1/user') return json(user);
    if (url.pathname === '/rest/v1/rpc/letter_active_banners') return json(authed ? [] : banners);
    if (url.pathname === '/rest/v1/rpc/letter_is_owner') return json(true);
    if (url.pathname === '/rest/v1/rpc/letter_admin_list_banners') return json([{ ...banners[0], placement: 'signin', active: true, created_at: banners[0].updated_at }]);
    if (url.pathname === '/rest/v1/mcp_grants') return json([{ user_id: UID, client_id: 'claude-client-1', client_name: 'Claude', can_read: true, can_write: true, can_delete: false, allowed_tools: null, granted_at: '2026-12-10T00:00:00Z', revoked_at: null }]);
    if (url.pathname === '/rest/v1/mcp_audit') return json([{ id: 'a1', client_name: 'Claude', tool: 'search_messages', target_id: 'invoice', result: '3 messages', status: 'ok', created_at: '2026-12-10T01:00:00Z' }]);
    if (url.pathname === '/rest/v1/mcp_send_requests') return json([]);
    if (url.pathname === '/functions/v1/mail') {
      const a = body.action;
      if (a === 'accounts') return json({ accounts: [{ id: ACCT, provider: 'gmail', email: 'owner@gmail.test', display_name: 'Owner Person', status: 'connected', connected_at: '2026-12-10T00:00:00Z' }] });
      if (a === 'folders') return json({ folders: [{ id: 'inbox', name: 'INBOX', system: true, unread: 1, total: 2 }, { id: 'Label_7', name: 'Receipts', system: false, unread: 0, total: 4 }] });
      if (a === 'list') return json({ messages: body.folder === 'inbox' || body.query ? [
        { id: 'g1', folder: 'inbox', labels: [], unread: true, starred: false, from: { name: 'Real Sender', email: 'sender@corp.test' }, to: [{ name: 'Owner', email: 'owner@gmail.test' }], cc: [], subject: 'Quarterly invoice', snippet: 'Please find the invoice attached', date: new Date().toISOString(), hasAttachments: true, attachments: [{ name: 'invoice.pdf', size: 20480 }] },
        { id: 'g2', folder: 'inbox', labels: ['Label_7'], unread: false, starred: true, from: { name: 'Store', email: 'store@shop.test' }, to: [{ name: 'Owner', email: 'owner@gmail.test' }], cc: [], subject: 'Your receipt', snippet: 'Thanks for your order', date: new Date(Date.now() - 3600e3).toISOString(), hasAttachments: false, attachments: [] },
      ] : [] });
      if (a === 'get') return json({ message: { id: body.id, folder: 'inbox', labels: [], unread: false, starred: false, from: { name: 'Real Sender', email: 'sender@corp.test' }, to: [], cc: [], subject: 'Quarterly invoice', snippet: '', date: new Date().toISOString(), hasAttachments: true, attachments: [{ name: 'invoice.pdf', size: 20480 }],
        body: '<style>body{display:none}</style><p id="real-body">Real body text</p><script>window.__pwned=1</script><img src=x onerror="window.__pwned=2"><a href="javascript:alert(1)">bad</a><div style="position:fixed;inset:0">overlay</div>' } });
      if (a === 'modify' || a === 'send' || a === 'save_draft') return json(a === 'save_draft' ? { id: 'r-draft-1', messageId: 'm-d1' } : { ok: true, id: 'sent1' });
      return json({ error: 'unexpected ' + a }, 400);
    }
    return json({});
  });
  if (signedIn) {
    await page.addInitScript(([s]) => localStorage.setItem('sb-ojgyapkemxsinqvvhcvu-auth-token', s),
      [JSON.stringify({ access_token: fakeJwt, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, user })]);
  }
  return calls;
}

const browser = await chromium.launch();
try {
  // ---------- A. signed out: built-in data keeps working, sign-in form, banner strip + dismissal ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 } });
    const page = await ctx.newPage();
    const calls = await setup(page, { signedIn: false });
    await page.goto(BASE); await page.waitForTimeout(1200);
    check(await page.locator('#list-body .row').count() > 3, 'signed out: built-in inbox still renders');
    check(await page.locator('#banners .strip').count() === 1, 'banner from the database shows on the sign-in placement');
    const stripText = await page.locator('#banners .strip').innerText();
    check(/Scheduled maintenance/.test(stripText), 'banner text comes from the database');
    const bg = await page.locator('#banners .strip').evaluate(el => getComputedStyle(el).backgroundColor);
    check(bg === 'rgb(224, 174, 87)', 'banner background color comes from the banner (' + bg + ')');
    const fg = await page.locator('#banners .strip').evaluate(el => getComputedStyle(el).color);
    check(fg === 'rgb(17, 17, 17)', 'banner text color picked for contrast');
    const h = await page.evaluate(() => document.querySelector('.app').getBoundingClientRect().bottom);
    check(Math.abs(h - 860) < 2, 'app still fits the window under the strip');
    await page.click('#banners .strip-x'); await page.waitForTimeout(100);
    check(await page.locator('#banners .strip').count() === 0, 'dismiss hides the banner');
    await page.reload(); await page.waitForTimeout(1000);
    check(await page.locator('#banners .strip').count() === 0, 'dismissed banner stays gone after reload');
    await page.click('[data-open-settings="profile"]'); await page.click('[data-set-sec="accounts"]'); await page.waitForTimeout(300);
    check(await page.locator('#lc-email').count() === 1 && await page.locator('#lc-pass').count() === 1, 'Settings → Accounts shows the Letter sign-in');
    check(await page.locator('[data-set-sec="admin"]').count() === 0, 'Admin is hidden when signed out');
    check(!calls.some(c => c.pageerror), 'no page errors signed out ' + JSON.stringify(calls.filter(c => c.pageerror)));
    check(!calls.some(c => c.path === '/functions/v1/mail'), 'no mail calls when signed out');
    await ctx.close();
  }
  // ---------- B. signed in owner with a (mocked) Gmail account ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 } });
    const page = await ctx.newPage();
    const calls = await setup(page, { signedIn: true });
    await page.goto(BASE); await page.waitForTimeout(2500);
    const subjects = await page.locator('#list-body .row .subj').allInnerTexts();
    check(subjects.some(s => /Quarterly invoice/.test(s)) && !subjects.some(s => /Homepage review/.test(s)), 'signed in: inbox shows the real account mail only ' + JSON.stringify(subjects));
    check(await page.locator('#side .acct').first().innerText().then(t => /owner@gmail\.test/.test(t)), 'sidebar lists the connected Gmail account');
    check(await page.locator('#side [data-folder="' + ACCT + '|Label_7"]').count() === 1, 'Gmail user labels appear as folders');
    await page.locator('#list-body .row', { hasText: 'Quarterly invoice' }).click(); await page.waitForTimeout(800);
    check(await page.locator('#read #real-body').count() === 0 && await page.locator('#read').innerText().then(t => /Real body text/.test(t)), 'opening a message loads the real body');
    check(await page.evaluate(() => !window.__pwned), 'email scripts and handlers do not run');
    check(await page.locator('#read style, #read script, #read [onerror]').count() === 0, 'style/script/handlers stripped from email HTML');
    check(await page.locator('#read a[href^="javascript"]').count() === 0, 'javascript: links removed');
    check(await page.locator('#read [style*="position"]').count() === 0, 'positioned overlays removed');
    check(calls.some(c => c.path === '/functions/v1/mail' && c.body.action === 'modify' && c.body.op === 'read'), 'opening an unread message marks it read on the server');
    check(calls.filter(c => c.path === '/functions/v1/mail').every(c => c.authed), 'every mail call carries the owner session');
    await page.click('#read .bar [data-act="archive"]'); await page.waitForTimeout(700);
    check(calls.some(c => c.body?.action === 'modify' && c.body.op === 'archive'), 'archive goes to the server');
    // compose + send
    await page.click('[data-compose]'); await page.waitForTimeout(300);
    await page.fill('#c-to-input', 'friend@else.test'); await page.keyboard.press('Enter');
    await page.fill('#c-subj', 'Hello from Letter');
    await page.click('[data-send]'); await page.waitForTimeout(800);
    const send = calls.find(c => c.body?.action === 'send');
    check(!!send && send.body.to[0].email === 'friend@else.test' && send.body.subject === 'Hello from Letter', 'send goes to the server with the right recipient');
    // Admin
    await page.click('[data-open-settings="profile"]'); await page.waitForTimeout(200);
    check(await page.locator('[data-set-sec="admin"]').count() === 1, 'Admin appears for the owner');
    await page.click('[data-set-sec="admin"]'); await page.waitForTimeout(1200);
    const admin = await page.locator('#settings-root .settings-pane').innerText();
    for (const s of ['Accounts', 'Send approvals', 'Assistant grants', 'Audit log', 'Announcement banners', 'Danger zone']) check(admin.toLowerCase().includes(s.toLowerCase()), 'Admin section: ' + s);
    check(/Claude/.test(admin) && /search_messages/.test(admin), 'grants and audit rows load');
    check(/functions\/v1\/mcp/.test(admin), 'MCP server URL is shown');
    await page.fill('[data-la-input="body"]', 'New banner text'); await page.waitForTimeout(100);
    check(/New banner text/.test(await page.locator('[data-la-preview]').innerText()), 'banner editor preview updates live');
    await page.click('[data-la="edit-grant"]'); await page.waitForTimeout(100);
    check(await page.locator('[data-la-tool]').count() === 15, 'grant tool picker lists every mail tool');
    check(!calls.some(c => c.pageerror), 'no page errors signed in ' + JSON.stringify(calls.filter(c => c.pageerror)));
    await page.screenshot({ path: '/tmp/letter-admin.png' });
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
console.log(failures ? failures + ' FAILED' : 'all passed');
process.exit(failures ? 1 : 0);
