/* Letter cloud: sign-in, real Gmail / Outlook mail through Letter's Supabase Edge Functions, sync.
   - The browser holds only the owner's Supabase session. Provider tokens never reach the browser: every mail action goes to
     the `mail` Edge Function, which decrypts the token from Supabase Vault at the moment of use.
   - The Supabase URL and publishable key below are public by design (same as Daylight's site); they only identify the
     project. Secrets (service key, Google / Microsoft client secrets) live in Supabase Edge Function secrets only.
   - Signed out, Letter keeps working exactly as before on its built-in data (data.js). */
(function () {
  'use strict';
  var SUPA = 'https://ojgyapkemxsinqvvhcvu.supabase.co';
  var KEY = 'sb_publishable_LcIHzTkd4PUdHq8vsrRVZA_qMSa-5pv';
  var L = window.LetterApp;
  if (!L) return;
  var S = L.S, msgs = L.msgs, state = L.state, esc = L.esc, ic = L.ic;
  var sb = window.supabase && window.supabase.createClient ? window.supabase.createClient(SUPA, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  var C = window.letterCloud = { client: sb, url: SUPA, key: KEY, mcpUrl: SUPA + '/functions/v1/mcp', user: null, owner: false, real: false, accounts: [], folders: {}, ready: false };
  var COLORS = { gmail: '#E5534B', outlook: '#4C8DFF' };
  var KIND = { gmail: 'Gmail', outlook: 'Outlook' };
  var sample = { accounts: S.accounts.slice(), msgs: msgs.slice(), custom: S.customFolders.slice(), me: Object.assign({}, S.me) };
  var authMsg = '', authBusy = false;

  /* ---------------------------------------------------------------- helpers */
  function token() { return sb ? sb.auth.getSession().then(function (r) { return r.data.session && r.data.session.access_token; }) : Promise.resolve(null); }
  async function call(fn, body) {
    var t = await token();
    if (!t) throw Error('Sign in to Letter first');
    var r = await fetch(SUPA + '/functions/v1/' + fn, { method: 'POST', headers: { authorization: 'Bearer ' + t, apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      var e = Error(j.error || ('Request failed (' + r.status + ')'));
      e.status = r.status; e.reconnect = !!j.reconnect; e.setup = !!j.setup;
      if (j.reconnect && j.account_id) markReconnect(j.account_id);
      throw e;
    }
    return j;
  }
  C.api = function (action, body) { return call('mail', Object.assign({ action: action }, body || {})); };
  C.call = call;
  C.rpc = async function (name, args) { var r = await sb.rpc(name, args || {}); if (r.error) throw r.error; return r.data; };
  var real = function (m) { return !!(m && m._real); };
  var realAcct = function (id) { return C.real && C.accounts.some(function (a) { return a.id === id; }); };
  var splitId = function (id) { var i = String(id).indexOf('|'); return [id.slice(0, i), id.slice(i + 1)]; };
  function fmtSize(n) { n = +n || 0; return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n > 1024 ? Math.round(n / 1024) + ' KB' : n + ' B'; }
  function txt2html(t) { return esc(t).replace(/\n/g, '<br>'); }
  /* email HTML is untrusted: sanitize before it is put in the page; without the sanitizer, show it as text */
  function clean(html) {
    if (!window.DOMPurify) return txt2html(String(html || '').replace(/<[^>]+>/g, ' '));
    var out = window.DOMPurify.sanitize(String(html || ''), {
      FORBID_TAGS: ['style', 'link', 'meta', 'base', 'form', 'input', 'button', 'textarea', 'select', 'iframe', 'frame', 'object', 'embed', 'svg', 'math', 'video', 'audio'],
      FORBID_ATTR: ['id', 'class', 'srcset'], ALLOW_DATA_ATTR: false,
    });
    var box = document.createElement('div'); box.innerHTML = out;
    box.querySelectorAll('[style]').forEach(function (el) { if (/position|z-index|@import|expression|url\(/i.test(el.getAttribute('style'))) el.removeAttribute('style'); });
    box.querySelectorAll('a[href]').forEach(function (a) { if (!/^(https?:|mailto:)/i.test(a.getAttribute('href'))) a.removeAttribute('href'); else { a.target = '_blank'; a.rel = 'noopener noreferrer nofollow'; } });
    return box.innerHTML;
  }

  /* ---------------------------------------------------------------- data mapping */
  function toMsg(acct, m) {
    var labels = (m.labels || []).map(function (l) { return acct.id + '|' + l; });
    if (/^folder:/.test(m.folder)) labels.push(acct.id + '|' + m.folder.slice(7));
    return {
      id: acct.id + '|' + m.id, _real: true, _pid: m.id, _acct: acct.id, acct: acct.id,
      folder: /^folder:/.test(m.folder) ? 'archive' : m.folder, labels: labels,
      unread: !!m.unread, starred: !!m.starred, tags: [], thread: [],
      from: m.from && m.from.email ? m.from : { name: m.from && m.from.name || '(unknown)', email: '' },
      to: (m.to && m.to.length) ? m.to : [{ name: '(no recipient)', email: '' }], cc: m.cc || [],
      subject: m.subject || '(no subject)', body: txt2html(m.snippet || ''), date: new Date(m.date),
      attachments: (m.attachments || []).map(function (a) { return { name: a.name, size: fmtSize(a.size) }; }),
      ai: { summary: '', needs: '', kind: 'none' },
    };
  }
  function merge(acct, list, hit) {
    list.forEach(function (raw) {
      var m = toMsg(acct, raw);
      if (hit) m._hit = hit;
      var old = msgs.find(function (x) { return x.id === m.id; });
      if (old) {
        if (old._busyUntil && old._busyUntil > Date.now()) return;   // a change of ours is still on its way
        Object.assign(old, { folder: m.folder, labels: m.labels, unread: old.id === state.sel ? false : m.unread, starred: m.starred, subject: m.subject, date: m.date });
        if (!old._full) old.body = m.body;
        if (hit) old._hit = hit;
        if (old.attachments.length < m.attachments.length) old.attachments = m.attachments;
      } else msgs.push(m);
    });
  }
  function appAccount(a) {
    var ok = a.status === 'connected';
    return { id: a.id, kind: KIND[a.provider], label: a.display_name || a.email, name: a.display_name || a.email, email: a.email, color: COLORS[a.provider],
      photo: null, connected: ok, reconnect: a.status === 'reconnect', provider: a.provider, sync: a._sync || '5', days: '30', lastError: a.last_error || '' };
  }
  function markReconnect(id) {
    var a = C.accounts.find(function (x) { return x.id === id; }); if (!a || a.status === 'reconnect') return;
    a.status = 'reconnect'; apply();
    L.toast((KIND[a.provider] || 'Mail') + ' needs to be reconnected', function () { L.openSettings('accounts'); });
  }

  /* switch the UI to real mail (owner signed in, at least one account) or back to the built-in data */
  function apply() {
    var wantReal = !!(C.user && C.owner && C.accounts.length);
    if (wantReal) {
      S.accounts.splice(0, S.accounts.length); C.accounts.forEach(function (a) { S.accounts.push(appAccount(a)); });
      var custom = [];
      C.accounts.forEach(function (a) {
        (C.folders[a.id] || []).filter(function (f) { return !f.system; }).forEach(function (f) {
          custom.push({ id: a.id + '|' + f.id, name: f.name + (C.accounts.length > 1 ? ' · ' + KIND[a.provider] : ''), unread: f.unread });
        });
      });
      S.customFolders.splice(0, S.customFolders.length); custom.forEach(function (f) { S.customFolders.push(f); });
      S.me.name = (C.accounts[0] && C.accounts[0].display_name) || (C.user.email || '').split('@')[0];
      S.me.email = C.user.email || '';
      if (!C.real) { msgs.splice(0, msgs.length); state.sel = null; state.acct = null; state.folder = 'inbox'; state.loading = true; }
      C.real = true;
    } else if (C.real) {
      C.real = false;
      S.accounts.splice(0, S.accounts.length); sample.accounts.forEach(function (a) { S.accounts.push(a); });
      S.customFolders.splice(0, S.customFolders.length); sample.custom.forEach(function (f) { S.customFolders.push(f); });
      msgs.splice(0, msgs.length); sample.msgs.forEach(function (m) { msgs.push(m); });
      Object.assign(S.me, sample.me); state.sel = null; state.acct = null; state.folder = 'inbox';
    }
    L.render();
    if (state.settings) L.renderSettings();
  }

  /* ---------------------------------------------------------------- sync */
  var loaded = {}, syncing = false, lastSync = 0;
  async function loadFolder(folder, onlyAcct, max) {
    var accts = C.accounts.filter(function (a) { return a.status === 'connected' && (!onlyAcct || a.id === onlyAcct); });
    await Promise.all(accts.map(async function (a) {
      try { var r = await C.api('list', { account_id: a.id, folder: folder, max: max || 30 }); merge(a, r.messages || []); }
      catch (e) { if (!e.reconnect) console.warn('Letter: could not load ' + folder, e.message); }
    }));
  }
  async function loadCustom(id) {
    var p = splitId(id), a = C.accounts.find(function (x) { return x.id === p[0]; }); if (!a || a.status !== 'connected') return;
    try { var r = await C.api('list', { account_id: a.id, folder: p[1], max: 30 }); merge(a, r.messages || []); } catch (e) { /* toast below */ }
  }
  async function loadFolders() {
    await Promise.all(C.accounts.filter(function (a) { return a.status === 'connected'; }).map(async function (a) {
      try { C.folders[a.id] = (await C.api('folders', { account_id: a.id })).folders || []; } catch (e) { /* reconnect handled in call() */ }
    }));
  }
  async function loadAccounts() {
    var r = await C.api('accounts');
    var prev = {}; C.accounts.forEach(function (a) { prev[a.id] = a._sync; });
    C.accounts = (r.accounts || []).map(function (a) { a._sync = prev[a.id] || '5'; return a; });
  }
  async function sync(full) {
    if (!C.real || syncing) return;
    syncing = true; showPull('sync');
    try {
      await loadAccounts();
      if (full) { await loadFolders(); }
      apply();
      await loadFolder('inbox', null, 40);
      if (full) await Promise.all([loadFolder('sent', null, 20), loadFolder('drafts', null, 20), loadFolder('starred', null, 20)]);
      if (state.folder !== 'inbox' && !String(state.folder).startsWith('tag:')) await refreshFolder(state.folder, state.acct);
      lastSync = Date.now();
    } catch (e) { if (!e.reconnect) L.toast('Couldn’t refresh mail. ' + e.message); }
    state.loading = false; syncing = false; showPull('');
    if (!state.sel && !L.isNarrow()) state.sel = (L.visible()[0] || {}).id || null;
    L.renderMain();
  }
  async function refreshFolder(f, acct) {
    if (f.indexOf('|') > 0) return loadCustom(f);
    return loadFolder(f, acct);
  }
  C.sync = sync;

  /* ---------------------------------------------------------------- hooks used by app.js */
  var draftTimers = {};
  function modify(m, op, value) {
    m._busyUntil = Date.now() + 15000;
    return C.api('modify', { account_id: m._acct, id: m._pid, op: op, value: value })
      .then(function () { m._busyUntil = Date.now() + 3000; })
      .catch(function (e) { m._busyUntil = 0; L.toast('Couldn’t update that message. ' + e.message, null, 'danger'); sync(false); });
  }
  window.LetterHooks = {
    isReal: real,
    isRealAcct: realAcct,
    isOwner: function () { return C.owner; },
    onRead: function (m) { if (real(m)) modify(m, 'read'); },
    onUnread: function (m) { if (real(m)) modify(m, 'unread'); },
    onStar: function (m) { if (real(m)) modify(m, m.starred ? 'star' : 'unstar'); },
    onOpen: async function (m) {
      if (!real(m) || m._full || m._loading || m.folder === 'drafts') return;
      m._loading = true;
      try {
        var r = await C.api('get', { account_id: m._acct, id: m._pid });
        m.body = clean(r.message.body); m._full = true;
        m.attachments = (r.message.attachments || []).map(function (a) { return { name: a.name, size: fmtSize(a.size) }; });
        if (r.message.cc) m.cc = r.message.cc;
        if (state.sel === m.id) { L.renderRead(); }
      } catch (e) { if (!e.reconnect) L.toast('Couldn’t open that message. ' + e.message); }
      m._loading = false;
    },
    onMove: function (m, to, from) {
      if (!real(m)) return;
      if (to === 'trash') return modify(m, 'trash');
      var go = function () {
        if (to === 'archive') return modify(m, 'archive');
        if (to === 'inbox' || to === 'spam') return modify(m, 'move', to);
        if (to.indexOf('|') > 0) return modify(m, 'move', splitId(to)[1]);
      };
      if (from === 'trash') return modify(m, 'untrash').then(function () { if (to !== 'inbox') return go(); });
      return go();
    },
    onFolder: function (f, acct) {
      if (!C.real || String(f).startsWith('tag:')) return;
      var key = f + '|' + (acct || '');
      if (loaded[key] && Date.now() - loaded[key] < 60000) return;
      loaded[key] = Date.now();
      var had = L.visible().length;
      if (!had) { state.loading = true; }
      refreshFolder(f, acct).then(function () {
        state.loading = false; state.animRows = !had;
        if (!state.sel && !L.isNarrow()) state.sel = (L.visible()[0] || {}).id || null;
        L.renderMain();
      });
    },
    onSearch: function (q) {
      if (!C.real) return;
      q = String(q || '').trim(); clearTimeout(draftTimers.__q);
      if (q.length < 2) return;
      draftTimers.__q = setTimeout(async function () {
        var accts = C.accounts.filter(function (a) { return a.status === 'connected'; });
        await Promise.all(accts.map(async function (a) {
          try { var r = await C.api('list', { account_id: a.id, folder: 'all', query: q, max: 30 }); merge(a, r.messages || [], q.toLowerCase()); } catch (e) { /* keep local results */ }
        }));
        if (state.q.trim() === q) { L.renderSide(); L.renderList(); }
      }, 350);
    },
    onDraft: function (d, c) {
      if (!realAcct(c.acct)) return;
      clearTimeout(draftTimers[d.id]);
      draftTimers[d.id] = setTimeout(function () {
        var body = { account_id: c.acct, to: c.to, cc: c.cc, bcc: c.bcc, subject: c.subject, html: c.body, reply_to: c.replyTo || undefined };
        if (d._draftId) body.draft_id = d._draftId; else if (d._pid && d._acct === c.acct) { body.draft_id = d._pid; body.draft_is_message = true; }
        d._saving = C.api('save_draft', body).then(function (r) { d._draftId = r.id; d._real = true; d._acct = c.acct; }).catch(function (e) { L.toast('Draft not saved to ' + KIND[(C.accounts.find(function (a) { return a.id === c.acct; }) || {}).provider] + '. ' + e.message); });
      }, 900);
    },
    onDiscard: function (d) {
      if (!d || !(d._draftId || d._pid)) return;
      clearTimeout(draftTimers[d.id]);
      C.api('discard_draft', { account_id: d._acct, draft_id: d._draftId || d._pid, draft_is_message: !d._draftId }).catch(function () {});
    },
    onSend: async function (c, d) {
      if (d) { clearTimeout(draftTimers[d.id]); if (d._saving) await d._saving.catch(function () {}); }
      var body = { account_id: c.acct, to: c.to, cc: c.cc, bcc: c.bcc, subject: c.subject, html: c.body, reply_to: c.replyTo || undefined };
      if (d && d._draftId) body.draft_id = d._draftId; else if (d && d._pid && d._acct === c.acct) { body.draft_id = d._pid; body.draft_is_message = true; }
      await C.api('send', body);
      setTimeout(function () { loadFolder('sent', c.acct, 20).then(function () { L.renderSide(); if (state.folder === 'sent') L.renderList(); }); }, 1500);
    },
    accountsTop: function () { return authGroup(); },
    settings: function (sec) {
      if (sec === 'accounts' && C.real) return authGroup() + realAccountsHTML();
      if (sec === 'admin') return window.letterAdmin ? window.letterAdmin.html() : '';
      return null;
    },
    afterSettings: function (root) {
      if (state.settings && state.settings.sec === 'admin' && window.letterAdmin) window.letterAdmin.mount(root);
    },
  };

  /* keep the reply target so a reply threads in Gmail / Outlook */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act="reply"], [data-act="replyAll"], [data-act="forward"]'); if (!b) return;
    var m = msgs.find(function (x) { return x.id === state.sel; });
    setTimeout(function () { if (state.compose && m && real(m) && b.dataset.act !== 'forward') state.compose.replyTo = m._pid; }, 0);
  }, true);
  document.addEventListener('click', function (e) {   // menu "Reply all" / "Forward" come through the shared menu
    var r = e.target.closest('.menu [data-i]'); if (!r) return;
    var m = msgs.find(function (x) { return x.id === state.sel; });
    setTimeout(function () { if (state.compose && m && real(m) && !state.compose.replyTo && /^Re:/i.test(state.compose.subject)) state.compose.replyTo = m._pid; }, 0);
  }, true);

  /* ---------------------------------------------------------------- Settings → Accounts */
  function authGroup() {
    if (!sb) return L.group('Letter account', L.row('Sign-in is unavailable', 'The sign-in library did not load. Check your connection and reload.', ''));
    if (!C.user) {
      return L.group('Letter account', '<div class="set-row stack lc-auth">' +
        '<input class="inp" id="lc-email" type="email" autocomplete="username" placeholder="Email" aria-label="Email">' +
        '<input class="inp" id="lc-pass" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password">' +
        '<div class="lc-auth-btns"><button class="btn sm primary" data-lc="signin"' + (authBusy ? ' disabled' : '') + '>Sign in</button><button class="btn sm ghost" data-lc="signup"' + (authBusy ? ' disabled' : '') + '>Create account</button></div>' +
        (authMsg ? '<div class="lc-note" role="status">' + esc(authMsg) + '</div>' : '') + '</div>');
    }
    var who = L.row('Signed in', L.mail(C.user.email || ''), '<button class="btn sm" data-lc="signout">Sign out</button>');
    if (!C.owner) who += L.row('Owner access needed', 'This account isn’t Letter’s owner yet, so it can’t connect mail.', '');
    else if (!C.accounts.length) who += L.row('No mail connected', '', '<button class="btn sm primary" data-lc-connect="gmail">Connect Gmail</button>');
    return L.group('Letter account', who) + (authMsg ? '<div class="lc-note" role="status">' + esc(authMsg) + '</div>' : '');
  }
  function folderRows(a) {
    var fs = (C.folders[a.id] || []).filter(function (f) { return f.id !== 'starred'; });
    if (!fs.length) return '';
    return '<div class="lc-folders">' + fs.map(function (f) { return '<span class="lc-folder"><span>' + esc(f.name) + '</span>' + (f.unread ? '<b>' + f.unread + '</b>' : '') + '</span>'; }).join('') + '</div>';
  }
  function realAccountsHTML() {
    var rows = C.accounts.map(function (a) {
      var A = appAccount(a);
      var status = a.status === 'reconnect' ? '<span class="lc-warn">Needs reconnect' + (a.last_error ? ' · ' + esc(a.last_error.slice(0, 80)) : '') + '</span>' : L.mail(a.email);
      var btns = a.status === 'reconnect'
        ? '<button class="btn sm primary" data-lc-connect="' + a.provider + '" data-hint="' + esc(a.email) + '">Reconnect</button><button class="btn sm danger" data-lc-disconnect="' + a.id + '">Disconnect</button>'
        : '<button class="btn sm danger" data-lc-disconnect="' + a.id + '">Disconnect</button>';
      return '<div class="set-row">' + L.av(A, 's40', A.color) + L.k(esc((a.display_name || a.email) + ' · ' + KIND[a.provider]), status) + '<span class="btns">' + btns + '</span></div>' + folderRows(a);
    }).join('');
    var sync = C.accounts.filter(function (a) { return a.status === 'connected'; }).map(function (a) {
      return L.group('Sync · ' + esc(KIND[a.provider]), L.row('Check for mail', '', '<button class="dd dd-pill" data-dd="sync:' + a.id + ':sync" aria-haspopup="menu" aria-expanded="false">' + esc(({ '1': 'Every minute', '5': 'Every 5 minutes', '15': 'Every 15 minutes', '60': 'Every hour' })[((S.accounts.find(function (x) { return x.id === a.id; }) || {}).sync) || a._sync] || 'Every 5 minutes') + ic('down', 'chev') + '</button>'));
    }).join('');
    var add = L.group('Add an account', [['G', 'Gmail', 'gmail'], ['O', 'Outlook', 'outlook']].map(function (x) { return L.row(x[1], '', '<button class="btn sm" data-lc-connect="' + x[2] + '">Connect</button>', '<span class="provider">' + x[0] + '</span>'); }).join(''));
    return L.group('Connected accounts', rows) + sync + add;
  }

  /* ---------------------------------------------------------------- connect / disconnect / auth actions */
  async function connect(provider, hint) {
    try {
      var r = await call('mail-oauth', { provider: provider, login_hint: hint || undefined });
      location.assign(r.url);
    } catch (e) { L.toast(e.setup ? (KIND[provider] + ' isn’t set up on the server yet.') : e.message, null, 'danger'); }
  }
  C.connect = connect;
  C.disconnect = async function (id) {
    var a = C.accounts.find(function (x) { return x.id === id; });
    await C.api('disconnect', { account_id: id });
    C.accounts = C.accounts.filter(function (x) { return x.id !== id; });
    for (var i = msgs.length - 1; i >= 0; i--) if (msgs[i]._acct === id) msgs.splice(i, 1);
    delete C.folders[id]; apply();
    L.toast((a ? a.email : 'Account') + ' disconnected');
  };
  document.addEventListener('click', async function (e) {
    var t = e.target.closest('[data-lc], [data-lc-connect], [data-lc-disconnect]'); if (!t) return;
    if (t.dataset.lcConnect) return connect(t.dataset.lcConnect, t.dataset.hint);
    if (t.dataset.lcDisconnect) {
      if (t.dataset.armed !== '1') { t.dataset.armed = '1'; t.textContent = 'Confirm disconnect'; setTimeout(function () { if (t.isConnected) { t.dataset.armed = ''; t.textContent = 'Disconnect'; } }, 4000); return; }
      t.disabled = true; try { await C.disconnect(t.dataset.lcDisconnect); } catch (err) { t.disabled = false; L.toast(err.message, null, 'danger'); } return;
    }
    var act = t.dataset.lc;
    if (act === 'signout') { await sb.auth.signOut(); return; }
    if (act === 'signin' || act === 'signup') {
      var email = (document.getElementById('lc-email') || {}).value || '', pass = (document.getElementById('lc-pass') || {}).value || '';
      if (!email.trim() || pass.length < 8) { authMsg = 'Enter your email and a password of at least 8 characters.'; L.renderSettings(); return; }
      authBusy = true; authMsg = ''; L.renderSettings();
      var res = act === 'signin' ? await sb.auth.signInWithPassword({ email: email.trim(), password: pass })
        : await sb.auth.signUp({ email: email.trim(), password: pass, options: { emailRedirectTo: location.origin + location.pathname } });
      authBusy = false;
      if (res.error) authMsg = res.error.message;
      else if (act === 'signup' && !res.data.session) authMsg = 'Check your email to confirm the account, then sign in.';
      L.renderSettings();
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'lc-pass') { var b = document.querySelector('[data-lc="signin"]'); if (b) b.click(); } });
  /* the shared "Check for mail" dropdown updates our accounts too */
  document.addEventListener('click', function (e) {
    var r = e.target.closest('.menu [data-i]'); if (!r || !C.real) return;
    setTimeout(function () { S.accounts.forEach(function (a) { var c = C.accounts.find(function (x) { return x.id === a.id; }); if (c && a.sync) c._sync = a.sync; }); schedule(); }, 0);
  });

  /* ---------------------------------------------------------------- refresh: on open, every few minutes, on return, on pull */
  var timer = null;
  function schedule() {
    clearInterval(timer);
    var mins = Math.min.apply(null, C.accounts.map(function (a) { return +(a._sync || 5); }).concat([5]));
    timer = setInterval(function () { if (!document.hidden && C.real) sync(false); }, mins * 60000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && C.real && Date.now() - lastSync > 30000) sync(false); });
  var pull = null;
  function showPull(mode) {
    if (!pull) { pull = document.createElement('div'); pull.className = 'lc-pull'; pull.setAttribute('aria-hidden', 'true'); }
    var host = document.querySelector('.list'); if (host && pull.parentNode !== host) host.appendChild(pull);
    pull.className = 'lc-pull' + (mode ? ' on ' + mode : '');
  }
  (function pullToRefresh() {
    var y0 = null, dy = 0;
    document.addEventListener('touchstart', function (e) { var b = e.target.closest('#list-body'); y0 = b && b.scrollTop <= 0 && C.real ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    document.addEventListener('touchmove', function (e) { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 20) showPull(dy > 70 ? 'ready' : 'pull'); }, { passive: true });
    document.addEventListener('touchend', function () { if (y0 == null) return; y0 = null; if (dy > 70) sync(false); else showPull(''); });
  })();

  /* ---------------------------------------------------------------- return from Google / Microsoft */
  function consumeReturn() {
    var q = new URLSearchParams(location.search);
    var connected = q.get('connected'), err = q.get('connect_error'), provider = q.get('provider');
    if (!connected && !err) return;
    ['connected', 'account', 'connect_error', 'provider'].forEach(function (k) { q.delete(k); });
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    setTimeout(function () {
      if (connected) L.toast((KIND[connected] || 'Mail') + ' connected');
      else if (err === 'admin_consent_required') {
        L.openSettings('accounts');
        authMsg = 'This school or work account needs approval from its IT administrator before Letter can connect. Letter did not connect it. Ask IT to grant admin consent for Letter (Mail.Read, Mail.ReadWrite, Mail.Send, offline access).';
        L.renderSettings();
      } else { L.toast((KIND[provider] ? KIND[provider] + ': ' : '') + err, null, 'danger'); }
    }, 700);
  }

  /* ---------------------------------------------------------------- session lifecycle */
  async function onSession(session) {
    var user = session && session.user || null;
    var changed = (user && user.id) !== (C.user && C.user.id);
    C.user = user;
    if (!user) { C.owner = false; C.accounts = []; C.folders = {}; apply(); C.ready = true; document.dispatchEvent(new Event('letter:auth')); return; }
    if (!changed && C.ready) return;
    try { C.owner = !!(await C.rpc('letter_is_owner')); } catch (e) { C.owner = false; }
    if (C.owner) { try { await loadAccounts(); } catch (e) { C.accounts = []; } }
    C.ready = true;
    apply();
    document.dispatchEvent(new Event('letter:auth'));
    if (C.real) { schedule(); sync(true); }
  }
  if (sb) {
    sb.auth.onAuthStateChange(function (ev, session) { setTimeout(function () { onSession(session); }, 0); });
    sb.auth.getSession().then(function (r) { onSession(r.data.session); });
  }
  consumeReturn();
})();
