/* Announcement strip at the top of Letter. Copied from Daylight's site/landing.js banner loader (same behavior, same rules):
   text, link and color come from the database (public letter_active_banners function); nothing is hardcoded.
   With no active banner nothing renders. A visitor can dismiss it (remembered in this browser). It refreshes every minute
   and when the tab returns, so an edited, deactivated or deleted banner never lingers. Background color comes from the
   banner; text color is picked for contrast. Signed in it shows "Letter app" banners, signed out "Sign-in screen" ones. */
(function () {
  var d = document, w = window, root = d.documentElement;
  var holder = d.getElementById('banners');
  if (!holder || !w.fetch) return;
  var cloud = function () { return w.letterCloud; };
  var SUPA = 'https://ojgyapkemxsinqvvhcvu.supabase.co', KEY = 'sb_publishable_LcIHzTkd4PUdHq8vsrRVZA_qMSa-5pv';
  var lastKey = '';
  var textOn = function (hex) {
    var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
    if (!m) return '#ffffff';
    var lin = function (v) { v = parseInt(v, 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return (0.2126 * lin(m[1]) + 0.7152 * lin(m[2]) + 0.0722 * lin(m[3])) > 0.4 ? '#111111' : '#ffffff';
  };
  w.letterBannerTextColor = textOn;
  var KEYD = 'letter-dismissed-banners', lastList = [];
  var dismissed = function () { try { return JSON.parse(localStorage.getItem(KEYD) || '[]'); } catch (e) { return []; } };
  var dismiss = function (id) { try { var a = dismissed(); if (a.indexOf(id) < 0) a.push(id); localStorage.setItem(KEYD, JSON.stringify(a.slice(-50))); } catch (e) {} };
  var setHeight = function () { root.style.setProperty('--banner-h', holder.offsetHeight + 'px'); w.dispatchEvent(new Event('resize')); };
  /* one strip row; also used by Admin for the live preview */
  var node = function (b, onDismiss) {
    var link = /^https?:\/\/\S+$/i.test(b.link || '') ? b.link : null;
    var row = d.createElement('div');
    row.className = 'strip live' + (onDismiss ? ' has-x' : '');
    if (/^#[0-9a-f]{6}$/i.test(b.color || '')) { row.style.background = b.color; row.style.color = textOn(b.color); }
    var inner = d.createElement(link ? 'a' : 'span'); inner.className = 'strip-in';
    var t = d.createElement('span'); t.textContent = b.body; inner.appendChild(t);
    if (link) {
      inner.href = link; inner.target = '_blank'; inner.rel = 'noopener noreferrer';
      var ar = d.createElement('span'); ar.className = 'arrow'; ar.setAttribute('aria-hidden', 'true'); ar.textContent = '›';
      inner.appendChild(ar);
    }
    row.appendChild(inner);
    if (onDismiss) {
      var x = d.createElement('button'); x.type = 'button'; x.className = 'strip-x'; x.setAttribute('aria-label', 'Dismiss this announcement'); x.title = 'Dismiss';
      x.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      x.addEventListener('click', onDismiss);
      row.appendChild(x);
    }
    return row;
  };
  w.letterBannerNode = node;
  var show = function (list) {
    lastList = list || [];
    var gone = dismissed();
    list = (list || []).filter(function (b) { return b && b.body && gone.indexOf(b.id) < 0; });
    var key = JSON.stringify(list);
    if (key === lastKey) return;
    lastKey = key;
    holder.textContent = '';
    list.forEach(function (b) { holder.appendChild(node(b, function () { dismiss(b.id); lastKey = ''; show(lastList); })); });
    setHeight();
  };
  var load = async function () {
    try {
      var headers = { apikey: KEY, 'Content-Type': 'application/json' };
      var c = cloud();
      if (c && c.client) { var s = (await c.client.auth.getSession()).data.session; if (s) headers.Authorization = 'Bearer ' + s.access_token; }
      var r = await w.fetch(SUPA + '/rest/v1/rpc/letter_active_banners', { method: 'POST', headers: headers, body: '{}', cache: 'no-store' });
      if (r.ok) show(await r.json());
    } catch (e) { /* keep what is showing */ }
  };
  w.letterBanners = { refresh: load };
  load();
  setInterval(function () { if (!d.hidden) load(); }, 60000);
  d.addEventListener('visibilitychange', function () { if (!d.hidden) load(); });
  d.addEventListener('letter:auth', load);
})();
