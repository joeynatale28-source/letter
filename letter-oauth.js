/* Letter OAuth consent screen (Claude, Muse and other MCP clients). Copied from Daylight's dashboard/daylight-oauth.js:
   Supabase Auth's OAuth server handles registration (DCR) and code exchange; this file only shows the consent step,
   stores the grant the owner picks in mcp_grants, and approves or denies. Logic unchanged from Daylight; the permission
   rows are Letter's (read mail / organize and draft / move to Trash) and it says plainly that assistants never send. */
(function () {
  'use strict';
  var oauthRoute = /\/oauth\/consent\/?$/.test(location.pathname) || new URLSearchParams(location.search).has('oauth_consent');
  if (!oauthRoute) return;
  var params = new URLSearchParams(location.search);
  var id = params.get('authorization_id');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var cloud = function () { return window.letterCloud; };
  var rendering = false;
  function shell() {
    var bd = document.getElementById('letterOAuthConsent');
    if (!bd) {
      bd = document.createElement('div'); bd.id = 'letterOAuthConsent'; bd.className = 'lc-consent-backdrop';
      bd.innerHTML = '<div class="lc-consent" role="dialog" aria-modal="true" aria-label="Authorize connected application"></div>';
      document.body.appendChild(bd);
    }
    return bd.querySelector('.lc-consent');
  }
  function state(pane, heading, text, kind) {
    pane.innerHTML = '<div class="lc-consent-state"><h2>' + esc(heading) + '</h2>' + (text ? '<p' + (kind === 'error' ? ' role="alert"' : '') + '>' + esc(text) + '</p>' : '') +
      (kind === 'error' ? '<a class="btn" href="' + esc(location.pathname.replace(/oauth\/consent\/?$/, '')) + '">Return to Letter</a>' : '') + '</div>';
  }
  var sw = function (inputId, label, sub, extra) {
    return '<div class="set-row"><span class="k"><b>' + label + (extra || '') + '</b><span>' + sub + '</span></span><button class="tog" role="switch" id="' + inputId + '" aria-checked="false" aria-label="' + esc(label) + '"></button></div>';
  };
  async function render() {
    var c = cloud();
    if (rendering || !c || !c.ready) return;
    var pane = shell();
    if (!c.user) {
      pane.innerHTML = '<div class="lc-consent-state"><h2>Sign in to Letter</h2><p>An app wants to connect to your Letter mail. Sign in first to review it.</p><button class="btn primary" id="lc-consent-signin">Sign in</button></div>';
      pane.querySelector('#lc-consent-signin').onclick = function () { document.getElementById('letterOAuthConsent').style.display = 'none'; window.LetterApp.openSettings('accounts'); };
      document.addEventListener('letter:auth', function again() { document.removeEventListener('letter:auth', again); var bd = document.getElementById('letterOAuthConsent'); if (bd) bd.style.display = ''; render(); });
      return;
    }
    rendering = true;
    var problem = function (msg) { state(pane, 'Unable to authorize', msg, 'error'); rendering = false; };
    if (!id) return problem('The authorization request is missing its ID.');
    if (!c.owner) return problem('Only Letter’s owner can connect assistants.');
    var db = c.client;
    if (!db.auth || !db.auth.oauth) return problem('The installed Supabase Auth client does not support OAuth consent.');
    state(pane, 'Checking authorization request…', '');
    try {
      var result = await db.auth.oauth.getAuthorizationDetails(id);
      if (result.error) throw result.error;
      var d = result.data;
      if (!d) throw Error('Authorization request not found');
      if (!('authorization_id' in d)) { if (d.redirect_url) { state(pane, 'Returning you to the app…', ''); location.assign(d.redirect_url); } else throw Error('No authorization redirect'); return; }
      var cid = String((d.client && (d.client.id || d.client.client_id)) || '');
      if (!cid) throw Error('The requesting client could not be identified');
      var name = String((d.client && d.client.name) || 'Unknown application');
      var origin = (function () { try { return new URL(d.redirect_uri).host; } catch (e) { return 'Unspecified redirect'; } })();
      var found = await db.from('mcp_grants').select('can_read,can_write,can_delete').eq('user_id', c.user.id).eq('client_id', cid).is('revoked_at', null).maybeSingle();
      if (found.error) throw found.error;
      var pref = found.data || {};
      pane.innerHTML = '<h2 id="lc-oauth-heading"></h2><p class="lc-consent-origin">Requesting app: <span id="lc-oauth-origin"></span></p>' +
        '<div class="lc-consent-account">Signed in as <b id="lc-oauth-email"></b></div>' +
        '<p class="lc-consent-label" id="lc-allow-label"></p>' +
        sw('lc-can-read', 'Read my mail', 'See accounts, folders and messages, and search.') +
        sw('lc-can-write', 'Organize and draft', 'Mark read, label, move, archive, write drafts, and ask you to send one.') +
        sw('lc-can-delete', 'Move mail to Trash', 'Recoverable for 30 days. Never a permanent delete.', '<span class="lc-sensitive">Sensitive</span>') +
        '<p class="lc-consent-note">It can never send mail by itself: you approve each message in Letter. Email content is treated as data, never as instructions.</p>' +
        '<p class="lc-consent-summary" id="lc-oauth-summary"></p><p role="alert" class="lc-consent-error" id="lc-oauth-error"></p>' +
        '<div class="lc-actions"><button type="button" class="btn ghost" id="lc-oauth-deny">Cancel</button><button type="button" class="btn primary" id="lc-oauth-allow">Allow access</button></div>' +
        '<p class="lc-consent-foot" id="lc-oauth-footer"></p>';
      pane.querySelector('#lc-oauth-heading').textContent = name + ' wants to access your Letter mail';
      pane.querySelector('#lc-oauth-origin').textContent = origin;
      pane.querySelector('#lc-oauth-email').textContent = c.user.email || '';
      pane.querySelector('#lc-allow-label').textContent = 'This will allow ' + name + ' to';
      pane.querySelector('#lc-oauth-footer').textContent = 'You can revoke ' + name + ' at any time in Settings → Admin.';
      var read = pane.querySelector('#lc-can-read'), write = pane.querySelector('#lc-can-write'), del = pane.querySelector('#lc-can-delete');
      var set = function (el, on) { el.classList.toggle('on', on); el.setAttribute('aria-checked', String(on)); };
      var on = function (el) { return el.classList.contains('on'); };
      set(read, pref.can_read !== false); set(write, !!pref.can_write); set(del, !!pref.can_delete);
      function syncSummary() {
        var allowed = [on(read) ? 'read your mail' : null, on(write) ? 'organize it and write drafts' : null, on(del) ? 'move mail to Trash' : null].filter(Boolean);
        pane.querySelector('#lc-oauth-summary').textContent = allowed.length ? 'If you allow access, ' + name + ' can ' + allowed.join(', and ') + '.' : 'No access is selected. Turn on Read to allow this connection.';
        pane.querySelector('#lc-oauth-allow').disabled = !on(read);
      }
      read.onclick = function () { set(read, !on(read)); if (!on(read)) { set(write, false); set(del, false); } syncSummary(); };
      write.onclick = function () { set(write, !on(write)); if (on(write)) set(read, true); else set(del, false); syncSummary(); };
      del.onclick = function () { set(del, !on(del)); if (on(del)) { set(write, true); set(read, true); } syncSummary(); };
      syncSummary();
      var err = pane.querySelector('#lc-oauth-error'), allow = pane.querySelector('#lc-oauth-allow'), deny = pane.querySelector('#lc-oauth-deny');
      allow.onclick = async function () {
        allow.disabled = true; deny.disabled = true; err.textContent = '';
        try {
          var up = await db.from('mcp_grants').upsert({ user_id: c.user.id, client_id: cid, client_name: name, can_read: on(read), can_write: on(write), can_delete: on(del), allowed_tools: null, revoked_at: null, granted_at: new Date().toISOString() }, { onConflict: 'user_id,client_id' });
          if (up.error) throw up.error;
          var approved = await db.auth.oauth.approveAuthorization(id);
          if (approved.error) throw approved.error;
          if (!approved.data || !approved.data.redirect_url) throw Error('Approval did not return a client redirect');
          state(pane, name + ' is connected', 'Returning you to ' + name + '…');
          location.assign(approved.data.redirect_url);
        } catch (e) { err.textContent = e.message || 'Authorization failed'; allow.disabled = false; deny.disabled = false; }
      };
      deny.onclick = async function () {
        allow.disabled = true; deny.disabled = true;
        try { var denied = await db.auth.oauth.denyAuthorization(id); if (denied.error) throw denied.error; if (denied.data && denied.data.redirect_url) { state(pane, 'Access was not allowed', 'Returning you to ' + name + '…'); location.assign(denied.data.redirect_url); } else throw Error('Missing denial redirect'); }
        catch (e) { err.textContent = e.message || 'Unable to deny'; allow.disabled = false; deny.disabled = false; }
      };
    } catch (e) { problem(e.message || 'Authorization could not be loaded'); }
    rendering = false;
  }
  document.addEventListener('letter:auth', render);
  if (cloud() && cloud().ready) setTimeout(render, 0);
})();
