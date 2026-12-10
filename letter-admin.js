/* Letter Admin (Settings → Admin, owner only). Pattern copied from Daylight's dashboard/daylight-admin.js:
   every owner action is a database call that re-checks the owner (security-definer RPCs + row level security), so
   hiding this section is a convenience, not the protection. Sections: Accounts, Send approvals, Assistant grants,
   Audit log, Announcement banners, Danger zone. */
(function () {
  'use strict';
  var L = window.LetterApp, C = function () { return window.letterCloud; };
  if (!L) return;
  var esc = L.esc;
  var TOOLS = [
    ['list_accounts', 'List accounts', 'read'], ['list_folders', 'List folders', 'read'], ['list_messages', 'List messages', 'read'],
    ['search_messages', 'Search', 'read'], ['get_message', 'Read a message', 'read'],
    ['mark_read', 'Mark read', 'write'], ['mark_unread', 'Mark unread', 'write'], ['add_label', 'Add label', 'write'], ['remove_label', 'Remove label', 'write'],
    ['move_message', 'Move', 'write'], ['archive_message', 'Archive', 'write'], ['untrash_message', 'Restore from Trash', 'write'],
    ['create_draft', 'Create drafts', 'write'], ['request_send', 'Ask me to send a draft', 'write'], ['trash_message', 'Move to Trash', 'delete'],
  ];
  var PRESETS = ['#4C8DFF', '#2EA36B', '#E0AE57', '#E5534B', '#8B7CF6', '#E57FA6', '#EDEDED', '#2B2B2B'];
  var cache = { grants: null, audit: null, sends: null, banners: null }, err = {};
  var bf = null, review = {}, editingGrant = {};
  var when = function (iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  var blankBanner = function () { return { id: null, body: '', color: '#4C8DFF', link: '', placement: 'app', active: true }; };
  var friendly = function (e) { var m = String((e && e.message) || e || ''); return /Banner text|banner color|link must|Pick where|Revoke the provider/i.test(m) ? m : /owner/i.test(m) ? 'Only the owner can do this.' : 'Couldn’t do that. ' + m.slice(0, 120); };

  function html() {
    var c = C();
    if (!c || !c.owner) return L.group('', L.row('Owner only', 'Sign in as Letter’s owner to use Admin.', ''));
    return [
      section('accounts', 'Accounts'), section('sends', 'Send approvals'), section('grants', 'Assistant grants'),
      L.group('Connect an assistant', L.row('MCP server URL', '<span class="lc-mono">' + esc(c.mcpUrl) + '</span>', '<button class="btn sm" data-la="copy-mcp">Copy</button>')),
      section('audit', 'Audit log'), section('banners', 'Announcement banners'), section('danger', 'Danger zone'),
    ].join('');
  }
  var section = function (id, title) { return '<section class="set-group" data-la-sec="' + id + '"><div class="set-group-title">' + title + '</div><div data-la-body="' + id + '"><div class="lc-empty">Loading…</div></div></section>'; };

  /* ------------------------------------------------------------ renderers */
  function rAccounts() {
    var c = C(), a = c.accounts;
    var rows = a.map(function (x) {
      var st = x.status === 'reconnect' ? '<span class="lc-warn">Needs reconnect</span>' : 'Connected';
      return '<div class="set-row">' + L.k(esc(x.email) + ' · ' + (x.provider === 'gmail' ? 'Gmail' : 'Outlook'), st + (x.last_refresh_at ? ' · token refreshed ' + esc(when(x.last_refresh_at)) : '') + (x.last_error && x.status === 'reconnect' ? ' · ' + esc(x.last_error.slice(0, 90)) : '')) +
        '<span class="btns">' + (x.status === 'reconnect' ? '<button class="btn sm primary" data-lc-connect="' + x.provider + '" data-hint="' + esc(x.email) + '">Reconnect</button>' : '') +
        '<button class="btn sm danger" data-lc-disconnect="' + x.id + '">Disconnect</button></span></div>';
    }).join('');
    return (rows || '<div class="lc-empty">No mail accounts connected.</div>') +
      '<div class="set-row">' + L.k('Connect', '') + '<span class="btns"><button class="btn sm" data-lc-connect="gmail">Gmail</button><button class="btn sm" data-lc-connect="outlook">Outlook</button></span></div>';
  }
  function rSends() {
    if (err.sends) return '<div class="lc-empty">' + esc(err.sends) + '</div>';
    var list = cache.sends; if (!list) return '<div class="lc-empty">Loading…</div>';
    if (!list.length) return '<div class="lc-empty">No messages waiting for your approval.</div>';
    return list.map(function (r) {
      var rv = review[r.id];
      var body = '';
      if (rv && rv.draft) {
        body = '<div class="lc-review"><div><b>To</b> ' + esc(rv.draft.to.map(function (p) { return p.email; }).join(', ')) + (rv.draft.cc.length ? ' · <b>Cc</b> ' + esc(rv.draft.cc.map(function (p) { return p.email; }).join(', ')) : '') + (rv.draft.bcc && rv.draft.bcc.length ? ' · <b>Bcc</b> ' + esc(rv.draft.bcc.map(function (p) { return p.email; }).join(', ')) : '') + '</div>' +
          '<div><b>Subject</b> ' + esc(rv.draft.subject) + '</div><div class="lc-review-body">' + esc(String(rv.draft.body || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()) + '</div>' +
          '<div class="lc-actions"><button class="btn sm ghost" data-la="reject" data-id="' + r.id + '">Don’t send</button><button class="btn sm primary" data-la="approve" data-id="' + r.id + '">Send this message</button></div></div>';
      } else if (rv && rv.error) body = '<div class="lc-empty">' + esc(rv.error) + '</div>';
      return '<div class="set-row">' + L.k(esc(r.subject || '(no subject)'), esc((r.client_name || 'Assistant') + ' asks to send to ' + (r.recipients || '?') + ' · ' + when(r.created_at))) +
        '<span class="btns">' + (rv && rv.draft ? '' : '<button class="btn sm" data-la="review" data-id="' + r.id + '">Review</button>') + '</span></div>' + body;
    }).join('');
  }
  function rGrants() {
    if (err.grants) return '<div class="lc-empty">' + esc(err.grants) + '</div>';
    var list = cache.grants; if (!list) return '<div class="lc-empty">Loading…</div>';
    if (!list.length) return '<div class="lc-empty">No assistant has connected yet. Add the MCP server URL below in Claude or Muse.</div>';
    return list.map(function (g) {
      var live = !g.revoked_at, ed = editingGrant[g.client_id];
      var allowed = Array.isArray(g.allowed_tools) ? g.allowed_tools : TOOLS.filter(function (t) { return t[2] === 'read' || (t[2] === 'write' && g.can_write) || (t[2] === 'delete' && g.can_delete); }).map(function (t) { return t[0]; });
      var summary = live ? allowed.length + ' tools' + (allowed.indexOf('trash_message') >= 0 ? ' · can trash' : '') : 'Revoked ' + when(g.revoked_at);
      var row = '<div class="set-row">' + L.k(esc(g.client_name || 'Assistant'), esc(summary) + ' · <span class="lc-mono">' + esc(String(g.client_id).slice(0, 12)) + '</span>') + '<span class="btns">' +
        (live ? '<button class="btn sm" data-la="edit-grant" data-id="' + esc(g.client_id) + '">' + (ed ? 'Close' : 'Tools') + '</button><button class="btn sm danger" data-la="revoke" data-id="' + esc(g.client_id) + '">Revoke</button>'
          : '<button class="btn sm ghost" data-la="delete-grant" data-id="' + esc(g.client_id) + '">Delete</button>') + '</span></div>';
      if (live && ed) {
        row += '<div class="lc-tools">' + TOOLS.map(function (t) {
          return '<label class="lc-tool"><input type="checkbox" data-la-tool="' + esc(g.client_id) + '" value="' + t[0] + '"' + (allowed.indexOf(t[0]) >= 0 ? ' checked' : '') + '><span>' + t[1] + (t[2] === 'delete' ? ' <em>Sensitive</em>' : '') + '</span></label>';
        }).join('') + '<div class="lc-note">Assistants can never send by themselves, change settings, filters or forwarding, or delete permanently.</div>' +
          '<div class="lc-actions"><button class="btn sm primary" data-la="save-grant" data-id="' + esc(g.client_id) + '">Save tools</button></div></div>';
      }
      return row;
    }).join('');
  }
  function rAudit() {
    if (err.audit) return '<div class="lc-empty">' + esc(err.audit) + '</div>';
    var list = cache.audit; if (!list) return '<div class="lc-empty">Loading…</div>';
    if (!list.length) return '<div class="lc-empty">No assistant activity yet.</div>';
    return '<div class="lc-audit">' + list.map(function (a) {
      return '<div class="lc-audit-row ' + esc(a.status) + '"><span class="t">' + esc(when(a.created_at)) + '</span><span class="w">' + esc(a.client_name || 'Assistant') + '</span><span class="x">' + esc(a.tool) + '</span><span class="r">' + esc([a.result, a.target_id].filter(Boolean).join(' · ').slice(0, 160)) + '</span></div>';
    }).join('') + '</div><div class="lc-actions"><button class="btn sm ghost" data-la="reload-audit">Refresh</button></div>';
  }
  function rBanners() {
    bf = bf || blankBanner();
    var sw = PRESETS.map(function (c) { return '<button class="sw ' + (bf.color === c ? 'on' : '') + '" style="--c:' + c + '" data-la="color" data-c="' + c + '" aria-label="Color ' + c + '" aria-pressed="' + (bf.color === c) + '"><i></i></button>'; }).join('') +
      '<label class="lc-custom-color" title="Custom color"><input type="color" data-la-input="color" value="' + esc(bf.color.toLowerCase()) + '" aria-label="Custom color"></label>';
    var place = [['app', 'Letter app'], ['signin', 'Sign-in screen'], ['both', 'Both']].map(function (p) { return '<button class="' + (bf.placement === p[0] ? 'on' : '') + '" role="radio" aria-checked="' + (bf.placement === p[0]) + '" data-la="place" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('');
    var form = '<div class="set-row stack lc-bform">' +
      '<input class="inp" data-la-input="body" maxlength="200" placeholder="Banner text" aria-label="Banner text" value="' + esc(bf.body) + '">' +
      '<input class="inp" data-la-input="link" type="url" placeholder="Link (optional), https://" aria-label="Link" value="' + esc(bf.link) + '">' +
      '<div class="swatches">' + sw + '</div>' +
      '<div class="seg set-seg" role="radiogroup" aria-label="Where it shows">' + place + '</div>' +
      '<label class="lc-tool"><input type="checkbox" data-la-input="active"' + (bf.active ? ' checked' : '') + '><span>Active</span></label>' +
      '<div class="lc-preview" data-la-preview></div>' +
      '<div class="lc-note" data-la-bstatus role="status"></div>' +
      '<div class="lc-actions">' + (bf.id ? '<button class="btn sm ghost" data-la="cancel-banner">Cancel</button>' : '') + '<button class="btn sm primary" data-la="save-banner">' + (bf.id ? 'Save changes' : 'Post banner') + '</button></div></div>';
    var list = '';
    if (err.banners) list = '<div class="lc-empty">' + esc(err.banners) + '</div>';
    else if (!cache.banners) list = '<div class="lc-empty">Loading…</div>';
    else if (!cache.banners.length) list = '<div class="lc-empty">No banners yet.</div>';
    else list = cache.banners.map(function (b) {
      var where = { app: 'Letter app', signin: 'Sign-in screen', both: 'App and sign-in screen' }[b.placement];
      return '<div class="set-row"><span class="lc-dot" style="background:' + esc(b.color) + '"></span>' + L.k(esc(b.body), (b.active ? 'Active' : 'Inactive') + ' · ' + where + (b.link ? ' · ' + esc(b.link) : '') + ' · ' + when(b.updated_at)) +
        '<span class="btns"><button class="btn sm" data-la="edit-banner" data-id="' + b.id + '">Edit</button><button class="btn sm" data-la="toggle-banner" data-id="' + b.id + '">' + (b.active ? 'Deactivate' : 'Activate') + '</button><button class="btn sm danger" data-la="delete-banner" data-id="' + b.id + '">Delete</button></span></div>';
    }).join('');
    return form + list;
  }
  function rDanger() {
    return '<div class="set-row">' + L.k('Revoke all provider tokens', 'Signs Letter out of every Gmail and Outlook account at once.') + '<button class="btn sm danger" data-la="revoke-all">Revoke all</button></div>' +
      '<div class="set-row">' + L.k('Delete Letter’s stored mail data', 'Accounts, send requests and the audit log. Revoke tokens first. Your mail stays in Gmail and Outlook.') + '<button class="btn sm danger" data-la="delete-data">Delete data</button></div>' +
      '<div class="lc-note">You can also remove Letter’s access at myaccount.google.com (Gmail) or account.microsoft.com (Outlook).</div>';
  }
  var R = { accounts: rAccounts, sends: rSends, grants: rGrants, audit: rAudit, banners: rBanners, danger: rDanger };
  function paint(root, id) {
    root = root || document.getElementById('settings-root');
    var ids = id ? [id] : Object.keys(R);
    ids.forEach(function (k) { var el = root && root.querySelector('[data-la-body="' + k + '"]'); if (el) el.innerHTML = R[k](); });
    preview(root);
  }
  function preview(root) {
    root = root || document.getElementById('settings-root');
    var pv = root && root.querySelector('[data-la-preview]');
    if (pv && window.letterBannerNode) { pv.innerHTML = ''; pv.appendChild(window.letterBannerNode({ body: (bf && bf.body.trim()) || 'Your banner text', color: bf ? bf.color : '#4C8DFF', link: null })); }
  }

  /* ------------------------------------------------------------ loading (all through RLS / owner RPCs) */
  async function load(which) {
    var c = C(); if (!c || !c.owner) return;
    var db = c.client, jobs = [];
    var want = function (k) { return !which || which.indexOf(k) >= 0; };
    if (want('grants')) jobs.push(db.from('mcp_grants').select('*').order('granted_at', { ascending: false }).then(function (r) { if (r.error) err.grants = friendly(r.error); else { err.grants = ''; cache.grants = r.data; } }));
    if (want('audit')) jobs.push(db.from('mcp_audit').select('*').order('created_at', { ascending: false }).limit(100).then(function (r) { if (r.error) err.audit = friendly(r.error); else { err.audit = ''; cache.audit = r.data; } }));
    if (want('sends')) jobs.push(db.from('mcp_send_requests').select('*').eq('status', 'pending').order('created_at', { ascending: false }).then(function (r) { if (r.error) err.sends = friendly(r.error); else { err.sends = ''; cache.sends = r.data; } }));
    if (want('banners')) jobs.push(db.rpc('letter_admin_list_banners').then(function (r) { if (r.error) err.banners = friendly(r.error); else { err.banners = ''; cache.banners = r.data; } }));
    if (want('accounts')) jobs.push(c.api('accounts').then(function (r) { c.accounts = (r.accounts || []).map(function (a) { var o = c.accounts.find(function (x) { return x.id === a.id; }); a._sync = o ? o._sync : '5'; return a; }); }).catch(function () {}));
    await Promise.all(jobs);
    if (L.state.settings && L.state.settings.sec === 'admin') paint();
  }
  var mounted = 0;
  function mount(root) {
    paint(root);
    if (Date.now() - mounted > 4000) { mounted = Date.now(); load(); }
  }

  /* ------------------------------------------------------------ actions */
  function arm(btn, label) {
    if (btn.dataset.armed === '1') return true;
    var was = btn.textContent; btn.dataset.armed = '1'; btn.textContent = label || 'Click again to confirm';
    setTimeout(function () { if (btn.isConnected) { btn.dataset.armed = ''; btn.textContent = was; } }, 4000);
    return false;
  }
  function bstatus(text) { var el = document.querySelector('[data-la-bstatus]'); if (el) el.textContent = text || ''; }
  document.addEventListener('input', function (e) {
    var k = e.target.dataset && e.target.dataset.laInput; if (!k || !bf) return;
    if (k === 'active') bf.active = e.target.checked;
    else if (k === 'color') bf.color = String(e.target.value).toUpperCase();
    else bf[k] = e.target.value;
    bstatus(''); preview();
  });
  document.addEventListener('change', function (e) { var k = e.target.dataset && e.target.dataset.laInput; if (k === 'active') bf.active = e.target.checked; if (k === 'color') paint(null, 'banners'); });
  document.addEventListener('click', async function (e) {
    var t = e.target.closest('[data-la]'); if (!t) return;
    var c = C(), db = c && c.client, a = t.dataset.la, id = t.dataset.id;
    try {
      if (a === 'copy-mcp') { try { await navigator.clipboard.writeText(c.mcpUrl); L.toast('MCP server URL copied'); } catch (x) { L.toast(c.mcpUrl); } return; }
      if (a === 'color') { bf.color = t.dataset.c; paint(null, 'banners'); return; }
      if (a === 'place') { bf.placement = t.dataset.v; paint(null, 'banners'); return; }
      if (a === 'cancel-banner') { bf = blankBanner(); paint(); return; }
      if (a === 'edit-banner') { var b = (cache.banners || []).find(function (x) { return x.id === id; }); if (b) { bf = { id: b.id, body: b.body, color: b.color, link: b.link || '', placement: b.placement, active: b.active }; paint(); } return; }
      if (a === 'save-banner') {
        var link = bf.link.trim();
        if (!bf.body.trim()) return bstatus('Enter the banner text.');
        if (link && !/^https?:\/\/\S+$/i.test(link)) return bstatus('The link must start with http:// or https://');
        t.disabled = true;
        var r = await db.rpc('letter_admin_save_banner', { p_id: bf.id, p_body: bf.body.trim(), p_color: bf.color, p_link: link || null, p_placement: bf.placement, p_active: bf.active });
        if (r.error) { t.disabled = false; return bstatus(friendly(r.error)); }
        bf = blankBanner(); await load(['banners']); if (window.letterBanners) window.letterBanners.refresh(); L.toast('Banner saved'); return;
      }
      if (a === 'toggle-banner') { var bb = (cache.banners || []).find(function (x) { return x.id === id; }); var r2 = await db.rpc('letter_admin_set_banner_active', { p_id: id, p_active: !bb.active }); if (r2.error) throw r2.error; await load(['banners']); if (window.letterBanners) window.letterBanners.refresh(); return; }
      if (a === 'delete-banner') { if (!arm(t, 'Confirm delete')) return; var r3 = await db.rpc('letter_admin_delete_banner', { p_id: id }); if (r3.error) throw r3.error; await load(['banners']); if (window.letterBanners) window.letterBanners.refresh(); return; }
      if (a === 'edit-grant') { editingGrant[id] = !editingGrant[id]; paint(); return; }
      if (a === 'save-grant') {
        var picked = [].slice.call(document.querySelectorAll('[data-la-tool="' + CSS.escape(id) + '"]:checked')).map(function (x) { return x.value; });
        var lvl = function (n) { return TOOLS.some(function (tt) { return tt[2] === n && picked.indexOf(tt[0]) >= 0; }); };
        var del = lvl('delete'), wr = del || lvl('write');
        if (!picked.length) return L.toast('Pick at least one tool, or revoke the grant.');
        var r4 = await db.from('mcp_grants').update({ allowed_tools: picked, can_read: true, can_write: wr, can_delete: del }).eq('client_id', id).eq('user_id', c.user.id);
        if (r4.error) throw r4.error; editingGrant[id] = false; await load(['grants']); L.toast('Tools saved'); return;
      }
      if (a === 'revoke') { if (!arm(t, 'Confirm revoke')) return; var r5 = await db.from('mcp_grants').update({ revoked_at: new Date().toISOString() }).eq('client_id', id).eq('user_id', c.user.id); if (r5.error) throw r5.error; await load(['grants']); L.toast('Access revoked'); return; }
      if (a === 'delete-grant') { if (!arm(t, 'Confirm delete')) return; var r6 = await db.from('mcp_grants').delete().eq('client_id', id).eq('user_id', c.user.id); if (r6.error) throw r6.error; await load(['grants']); return; }
      if (a === 'reload-audit') { await load(['audit']); return; }
      if (a === 'review') {
        var rq = (cache.sends || []).find(function (x) { return x.id === id; });
        t.disabled = true;
        try { review[id] = await c.api('review_send', { request_id: id, account_id: rq.account_id }); } catch (x) { review[id] = { error: x.message }; }
        paint(); return;
      }
      if (a === 'approve') {
        var rq2 = (cache.sends || []).find(function (x) { return x.id === id; });
        if (!arm(t, 'Confirm: send it')) return;
        t.disabled = true;
        await c.api('approve_send', { request_id: id, account_id: rq2.account_id, hash: review[id].hash });
        delete review[id]; await load(['sends']); L.toast('Sent'); return;
      }
      if (a === 'reject') { var r7 = await db.rpc('letter_admin_reject_send', { p_id: id }); if (r7.error) throw r7.error; delete review[id]; await load(['sends']); L.toast('Not sent'); return; }
      if (a === 'revoke-all') {
        if (!arm(t, 'Confirm: revoke all')) return; t.disabled = true;
        var rr = await c.api('revoke_all'); L.toast('Revoked ' + rr.revoked + ' account' + (rr.revoked === 1 ? '' : 's'));
        await load(['accounts']); if (c.sync) location.reload(); return;
      }
      if (a === 'delete-data') {
        if (!arm(t, 'Confirm: delete data')) return; t.disabled = true;
        var r8 = await db.rpc('letter_admin_delete_mail_data'); if (r8.error) throw r8.error;
        L.toast('Deleted Letter’s stored mail data'); setTimeout(function () { location.reload(); }, 800); return;
      }
    } catch (x) { t.disabled = false; L.toast(friendly(x), null, 'danger'); }
  });
  window.letterAdmin = { html: html, mount: mount, load: load };
})();
