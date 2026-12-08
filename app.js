/* Letter — UI prototype. All data is local sample data (see data.js). Nothing is sent or synced. */
{
const S = window.SAMPLE;
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Icons ---------- */
const P = {
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  draft: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M16 13H8M16 17H8"/>',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  spam: '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><path d="M12 8v4M12 16h.01"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  all: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>',
  move: '<path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"/><path d="M2 13h10"/><path d="m9 16 3-3-3-3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  reply: '<polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
  replyAll: '<polyline points="7 17 2 12 7 7"/><polyline points="12 17 7 12 12 7"/><path d="M22 18v-2a4 4 0 0 0-4-4H7"/>',
  forward: '<polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  left: '<path d="m15 18-6-6 6-6"/>', down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  spark: '<path d="M12 3.5 13.8 9a1.5 1.5 0 0 0 1 1l5.7 1.9-5.7 1.9a1.5 1.5 0 0 0-1 1L12 20.5 10.2 15a1.5 1.5 0 0 0-1-1L3.5 12l5.7-1.9a1.5 1.5 0 0 0 1-1Z"/><path d="M19 2.5v4M17 4.5h4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><path d="M12 15V3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  tag: '<path d="M12 2H2v10l9.29 9.29a2.4 2.4 0 0 0 3.42 0l6.58-6.58a2.4 2.4 0 0 0 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  letter: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
};
const ic = (n, cls = '') => `<svg class="svg ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

/* ---------- Sample "photos" (generated, abstract, monochrome) ---------- */
const PHOTOS = {
  p1: ['#5a5a5a', '#2b2b2b', '#d9d9d9', '#8c8c8c'],
  p2: ['#474747', '#1f1f1f', '#bfbfbf', '#6d6d6d'],
  p3: ['#6b6b6b', '#333333', '#ededed', '#9a9a9a'],
  p4: ['#3d3d3d', '#191919', '#a8a8a8', '#5c5c5c'],
  p5: ['#606060', '#2e2e2e', '#cfcfcf', '#7a7a7a'],
};
const photoURI = k => {
  const [a, b, face, body] = PHOTOS[k];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="25" r="11" fill="${face}"/><path d="M10 64c2-14 11-21 22-21s20 7 22 21z" fill="${body}"/></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
};
const PHOTO_CACHE = Object.fromEntries(Object.keys(PHOTOS).map(k => [k, photoURI(k)]));
const IMG = {
  IMG_TERRACE: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 280"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#5e5e5e"/></linearGradient></defs><rect width="560" height="280" fill="url(#s)"/><circle cx="430" cy="80" r="34" fill="#d6d6d6"/><path d="M0 190h560v90H0z" fill="#2a2a2a"/><g fill="#474747"><rect x="30" y="120" width="70" height="70"/><rect x="110" y="100" width="60" height="90"/><rect x="180" y="135" width="80" height="55"/><rect x="270" y="110" width="50" height="80"/><rect x="330" y="128" width="90" height="62"/><rect x="430" y="118" width="100" height="72"/></g><g fill="#6a6a6a"><rect x="44" y="134" width="10" height="12"/><rect x="72" y="134" width="10" height="12"/><rect x="124" y="116" width="10" height="12"/><rect x="146" y="140" width="10" height="12"/><rect x="350" y="142" width="10" height="12"/><rect x="452" y="134" width="10" height="12"/><rect x="490" y="134" width="10" height="12"/></g><path d="M0 230h560" stroke="#8a8a8a" stroke-width="3"/><g stroke="#8a8a8a" stroke-width="3">' + Array.from({ length: 15 }, (_, i) => `<path d="M${20 + i * 38} 230v40"/>`).join('') + '</g><text x="20" y="262" font-family="Inter,sans-serif" font-size="13" fill="#bdbdbd">Sample image</text></svg>'),
  IMG_RIDGE: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 300"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2c2c"/><stop offset="1" stop-color="#6b6b6b"/></linearGradient></defs><rect width="560" height="300" fill="url(#s)"/><path d="M0 210 90 120l60 50 90-100 110 120 70-60 140 110v60H0z" fill="#3d3d3d"/><path d="M0 250 120 170l80 40 110-70 120 90 130-50v120H0z" fill="#262626"/><path d="m240 70 30 34-14-6-16 12-12-10-14 6z" fill="#d0d0d0"/><text x="20" y="284" font-family="Inter,sans-serif" font-size="13" fill="#bdbdbd">Sample image</text></svg>'),
};

/* ---------- State ---------- */
const now = new Date();
const msgs = S.messages.map(m => ({
  ...m,
  date: new Date(now - m.ago * 60000),
  body: m.body.replace(/IMG_\w+/g, k => IMG[k] || ''),
  thread: (m.thread || []).map(t => ({ ...t, date: new Date(now - t.ago * 60000) })),
}));
const state = {
  folder: 'inbox', acct: null, filter: 'all', q: '', sf: { att: false, unread: false, flagged: false, folder: '', tag: '', date: '' },
  showSearchFilters: false, sel: null, pane: 'mailboxes', loading: true, aiClosed: false, summarized: {}, animRows: false,
  openOld: {}, compose: null, settings: null, menu: null, demoEmpty: false,
  prefs: { density: 'comfortable', lines: 1, ai: true, needs: true, notify: true, notifyAcct: { g: true, p: true }, sound: false, signature: 'Alex' },
};

const FOLDERS = [
  { id: 'inbox', name: 'Inbox', icon: 'inbox' }, { id: 'starred', name: 'Starred', icon: 'star' },
  { id: 'sent', name: 'Sent', icon: 'send' }, { id: 'drafts', name: 'Drafts', icon: 'draft' },
  { id: 'archive', name: 'Archive', icon: 'archive' }, { id: 'spam', name: 'Spam', icon: 'spam' },
  { id: 'trash', name: 'Trash', icon: 'trash' }, { id: 'all', name: 'All Mail', icon: 'all' },
];
const acctById = id => S.accounts.find(a => a.id === id);
const tagById = id => S.tags.find(t => t.id === id);
const live = m => acctById(m.acct)?.connected !== false;
const inFolder = (m, f) => {
  if (!live(m)) return false;
  if (f === 'all') return !['spam', 'trash'].includes(m.folder);
  if (f === 'starred') return m.starred && m.folder !== 'trash';
  if (f.startsWith('tag:')) return m.tags.includes(f.slice(4)) && m.folder !== 'trash';
  if (f === 'inbox' && state.demoEmpty) return false;
  return m.folder === f;
};
const folderName = f => f.startsWith('tag:') ? (tagById(f.slice(4))?.name || 'Tag') : (FOLDERS.find(x => x.id === f) || S.customFolders.find(x => x.id === f) || { name: 'Mail' }).name;
const unreadIn = f => msgs.filter(m => inFolder(m, f) && m.unread).length;

/* ---------- Time ---------- */
const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const today0 = day0(now), DAY = 864e5;
const fmtTime = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const rel = d => {
  const t = day0(d);
  if (t === today0) return fmtTime(d);
  if (t === today0 - DAY) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};
const full = d => d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined }) + ' at ' + fmtTime(d);
const groupOf = d => {
  const t = day0(d);
  if (t === today0) return 'Today';
  if (t === today0 - DAY) return 'Yesterday';
  if (t > today0 - 7 * DAY) return 'Earlier this week';
  return 'Earlier';
};

/* ---------- Avatars ---------- */
const initials = n => (n || '?').replace(/[^A-Za-z\s]/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const av = (p, size = '', badge = '') => {
  const k = p.photo && PHOTO_CACHE[p.photo];
  return `<span class="av ${size}" title="${esc(p.name)}">${k ? `<img src="${k}" alt="">` : esc(initials(p.name))}${badge ? `<i class="badge" style="background:${badge}"></i>` : ''}</span>`;
};

/* ---------- Search ---------- */
const hasQuery = () => state.q.trim() || Object.entries(state.sf).some(([k, v]) => v);
const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim();
const preview = m => plain(m.body).slice(0, 180);
const hl = (text, q) => {
  const t = esc(text);
  if (!q) return t;
  const qq = esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return t.replace(new RegExp(qq, 'gi'), x => `<mark>${x}</mark>`);
};
const snippetAround = (text, q) => {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 40) return text;
  return '…' + text.slice(i - 30);
};

function visible() {
  const q = state.q.trim().toLowerCase();
  let list;
  if (hasQuery()) {
    const f = state.sf;
    list = msgs.filter(m => live(m) && (f.folder ? inFolder(m, f.folder) : m.folder !== 'trash' && m.folder !== 'spam'))
      .filter(m => !q || [m.from.name, m.from.email, m.subject, plain(m.body)].join(' ').toLowerCase().includes(q))
      .filter(m => (!f.att || m.attachments.length) && (!f.unread || m.unread) && (!f.flagged || m.starred) && (!f.tag || m.tags.includes(f.tag)))
      .filter(m => !f.date || (now - m.date) <= ({ today: 1, week: 7, month: 31 }[f.date]) * DAY && (f.date !== 'today' || day0(m.date) === today0));
  } else {
    list = msgs.filter(m => inFolder(m, state.folder));
    if (state.acct) list = list.filter(m => m.acct === state.acct);
    if (state.filter === 'unread') list = list.filter(m => m.unread);
    if (state.filter === 'flagged') list = list.filter(m => m.starred);
  }
  return list.sort((a, b) => b.date - a.date);
}

/* ---------- Shared popup menu ----------
   Every popup in the app goes through openMenu(): same panel, same rows, same motion,
   same positioning (flips up / sideways to stay on screen) and same keyboard behaviour. */
let MENU = {};
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function menuRowsHTML(items) {
  const radio = items.some(it => it.checked !== undefined);
  return items.map((it, i) => {
    if (it.sep) return '<div class="msep" role="separator"></div>';
    if (it.header) return `<div class="mh">${esc(it.header)}</div>`;
    return `<button class="mi ${it.danger ? 'danger' : ''}" role="${radio ? 'menuitemradio' : 'menuitem'}" ${radio ? `aria-checked="${!!it.checked}"` : ''} data-i="${i}" tabindex="-1" ${it.disabled ? 'disabled' : ''}>
      ${it.icon ? `<span class="mic">${it.icon}</span>` : ''}<span class="ml">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>
      ${radio ? `<span class="mck">${it.checked ? ic('check', 'sm') : ''}</span>` : ''}</button>`;
  }).join('');
}
function placeMenu(el, r) {
  const vw = innerWidth, vh = innerHeight, m = 8, gap = 6;
  el.style.maxHeight = (vh - 2 * m) + 'px';
  const w = el.offsetWidth, h = el.offsetHeight;
  let top, oy;
  if (r.bottom + gap + h <= vh - m) { top = r.bottom + gap; oy = 'top'; }
  else if (r.top - gap - h >= m) { top = r.top - gap - h; oy = 'bottom'; }
  else if (vh - r.bottom >= r.top) { top = r.bottom + gap; el.style.maxHeight = (vh - m - top) + 'px'; oy = 'top'; }
  else { const hh = r.top - gap - m; el.style.maxHeight = hh + 'px'; top = r.top - gap - Math.min(h, hh); oy = 'bottom'; }
  let left = r.left, ox = 'left';
  if (left + w > vw - m) { left = r.right - w; ox = 'right'; }
  left = Math.max(m, Math.min(left, vw - m - w));
  Object.assign(el.style, { top: top + 'px', left: left + 'px', transformOrigin: `${ox} ${oy}` });
}
function openMenu(anchor, items, onPick, opts = {}) {
  if (!opts.combo && MENU.el && MENU.anchor === anchor) { closeMenu(); return; }
  closeMenu(true);
  const el = document.createElement('div');
  el.className = 'menu'; el.id = 'menu'; el.setAttribute('role', opts.combo ? 'listbox' : 'menu');
  if (opts.label) el.setAttribute('aria-label', opts.label);
  el.innerHTML = menuRowsHTML(items);
  if (opts.minWidth) el.style.minWidth = opts.minWidth + 'px';
  document.body.append(el);
  placeMenu(el, (opts.rectEl || anchor).getBoundingClientRect());
  requestAnimationFrame(() => el.classList.add('in'));
  if (!opts.combo) anchor.setAttribute('aria-expanded', 'true');
  MENU = { el, anchor, items, onPick, combo: !!opts.combo };
  el.addEventListener(opts.combo ? 'mousedown' : 'click', e => {
    const b = e.target.closest('.mi'); if (!b || b.disabled) return;
    e.preventDefault();
    pickMenu(+b.dataset.i);
  });
  if (!opts.combo) (el.querySelector('.mi[aria-checked="true"]') || el.querySelector('.mi:not([disabled])'))?.focus({ preventScroll: true });
  else setActive(0);
}
function pickMenu(i) {
  const { items, onPick, anchor, el, combo } = MENU;
  const hadFocus = el && el.contains(document.activeElement);
  closeMenu();
  onPick?.(items[i].v, items[i]);
  if (hadFocus && !combo && anchor?.isConnected) anchor.focus({ preventScroll: true });
}
function closeMenu(instant) {
  const { el, anchor, combo } = MENU;
  if (!el) return;
  if (!combo) anchor?.setAttribute('aria-expanded', 'false');
  MENU = {};
  if (instant || reduceMotion()) el.remove();
  else { el.classList.add('out'); setTimeout(() => el.remove(), 130); }
}
const menuRows = () => [...(MENU.el?.querySelectorAll('.mi:not([disabled])') || [])];
function setActive(i) {
  const rows = menuRows(); if (!rows.length) return;
  rows.forEach(r => r.classList.remove('active'));
  const r = rows[(i + rows.length) % rows.length]; r.classList.add('active'); r.scrollIntoView({ block: 'nearest' });
}
function moveMenuFocus(delta, edge) {
  const rows = menuRows(); if (!rows.length) return;
  if (MENU.combo) {
    const cur = rows.findIndex(r => r.classList.contains('active'));
    setActive(edge === 'home' ? 0 : edge === 'end' ? rows.length - 1 : cur + delta);
    return;
  }
  const cur = rows.indexOf(document.activeElement);
  const n = edge === 'home' ? 0 : edge === 'end' ? rows.length - 1 : (cur + delta + rows.length) % rows.length;
  rows[n].focus({ preventScroll: false });
}
const outsideClose = e => { if (MENU.el && !MENU.el.contains(e.target) && !MENU.anchor?.contains(e.target)) closeMenu(); };
['pointerdown', 'mousedown', 'touchstart'].forEach(t => document.addEventListener(t, outsideClose, { capture: true, passive: true }));
document.addEventListener('scroll', e => { if (MENU.el && !MENU.el.contains(e.target) && !MENU.combo) closeMenu(); }, true);
addEventListener('resize', () => closeMenu(true));

/* ---------- Render: sidebar ---------- */
function renderSide() {
  const cnt = (n, dim) => n ? `<span class="count ${dim ? 'dim' : ''}">${n}</span>` : '';
  const isSel = f => !hasQuery() && state.folder === f && !state.acct;
  const accts = S.accounts.map(a => {
    const n = a.connected ? msgs.filter(m => m.acct === a.id && inFolder(m, 'inbox') && m.unread).length : 0;
    return `<button class="nav acct ${!hasQuery() && state.acct === a.id ? 'sel' : ''} ${a.connected ? '' : 'off'}" data-acct="${a.id}">
      ${av(a, 's32', a.color)}<span class="who"><b>${esc(a.name)} · ${esc(a.kind)}</b><span>${esc(a.email)}</span></span>${a.connected ? cnt(n) : '<span class="count dim">Off</span>'}</button>`;
  }).join('');
  const folders = FOLDERS.map(f => {
    const n = ['inbox', 'spam', 'starred'].includes(f.id) ? unreadIn(f.id) : f.id === 'drafts' ? msgs.filter(m => inFolder(m, 'drafts')).length : 0;
    return `<button class="nav ${isSel(f.id) ? 'sel' : ''}" data-folder="${f.id}">${ic(f.icon)}<span class="lbl">${f.name}</span>${cnt(n, f.id === 'drafts')}</button>`;
  }).join('');
  const custom = S.customFolders.map(f => `<button class="nav ${isSel(f.id) ? 'sel' : ''}" data-folder="${f.id}">${ic('folder')}<span class="lbl">${esc(f.name)}</span>${cnt(unreadIn(f.id))}</button>`).join('');
  const tags = S.tags.length ? S.tags.map(t => {
    const n = msgs.filter(m => inFolder(m, 'tag:' + t.id)).length;
    return `<button class="nav ${isSel('tag:' + t.id) ? 'sel' : ''}" data-folder="tag:${t.id}"><span class="tag-dot" style="background:${t.color}"></span><span class="lbl">${esc(t.name)}</span>${cnt(n, true)}</button>`;
  }).join('') : `<div class="side-empty">No tags yet. <button data-open-settings="tags">Create one in Settings</button></div>`;
  const sc = $('#side .side-scroll')?.scrollTop || 0;
  $('#side').innerHTML = `<div class="side-scroll">
    <div class="sec"><div class="sec-h">Accounts</div>${accts}
      <button class="nav add-row" data-add-account><span class="ring">${ic('plus', 'sm')}</span><span class="lbl">Add account</span></button></div>
    <div class="sec"><div class="sec-h">Mailboxes</div>${folders}</div>
    <div class="sec"><div class="sec-h">Folders</div>${custom}</div>
    <div class="sec"><div class="sec-h">Tags</div>${tags}</div>
  </div>
  <div class="me">${av(S.me, 's32')}<span class="who"><b>${esc(S.me.name)}</b><span>${esc(S.me.email)}</span></span>
    <button class="icon-btn" data-open-settings="profile" aria-label="Settings" title="Settings">${ic('gear')}</button></div>`;
  $('#side .side-scroll').scrollTop = sc;
}

/* ---------- Render: list ---------- */
function listTitle() {
  if (hasQuery()) return 'Search';
  if (state.acct) { const a = acctById(state.acct); return a.kind + ' inbox'; }
  return folderName(state.folder);
}
const DATE_OPTS = [['', 'Any date'], ['today', 'Today'], ['week', 'Past 7 days'], ['month', 'Past 30 days']];
function sfLabel(key) {
  const v = state.sf[key];
  if (key === 'folder') return v ? folderName(v) : 'Any folder';
  if (key === 'tag') return v ? (tagById(v)?.name || 'Any tag') : 'Any tag';
  return DATE_OPTS.find(o => o[0] === v)[1];
}
function renderListHead() {
  const f = state.sf;
  const sfOpen = state.showSearchFilters || hasQuery();
  const dd = key => `<button class="chip dd ${f[key] ? 'on' : ''}" data-dd="sf:${key}" aria-haspopup="menu" aria-expanded="false">${esc(sfLabel(key))}${ic('down', 'xs chev')}</button>`;
  $('#list-head').innerHTML = `
    <div class="list-title"><div><h1 id="list-h1">${esc(listTitle())}</h1><div class="sub" id="list-sub"></div></div>
      <button class="compose-btn" data-compose>${ic('pen', 'sm')}Compose</button></div>
    <label class="search">${ic('search', 'sm')}<input id="q" type="text" enterkeyhint="search" placeholder="Search all accounts" value="${esc(state.q)}" autocomplete="off" aria-label="Search all accounts">
      ${hasQuery() ? `<button class="icon-btn" data-clear-search aria-label="Clear search">${ic('x', 'sm')}</button>` : ''}</label>
    ${sfOpen ? `<div class="chips" id="sfilters">
      <button class="chip ${f.att ? 'on' : ''}" data-sft="att" aria-pressed="${f.att}">${ic('clip', 'xs')}Has attachment</button>
      <button class="chip ${f.unread ? 'on' : ''}" data-sft="unread" aria-pressed="${f.unread}">${ic('mail', 'xs')}Unread</button>
      <button class="chip ${f.flagged ? 'on' : ''}" data-sft="flagged" aria-pressed="${f.flagged}">${ic('star', 'xs')}Flagged</button>
      ${dd('folder')}${dd('tag')}${dd('date')}
    </div>` : `<div class="list-tools"><div class="seg" role="tablist" aria-label="Filter">
      ${['all', 'unread', 'flagged'].map(k => `<button role="tab" aria-selected="${state.filter === k}" class="${state.filter === k ? 'on' : ''}" data-filter="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div>`}`;
}
let listKey = '';
function renderList() {
  const body = $('#list-body');
  body.className = ['list-body', state.prefs.density === 'compact' ? 'compact' : '', 'lines-' + state.prefs.lines].join(' ');
  const items = visible();
  const sub = $('#list-sub');
  if (sub) sub.textContent = hasQuery() ? `${items.length} result${items.length === 1 ? '' : 's'} across all accounts` : `${items.filter(m => m.unread).length} unread · ${items.length} total`;
  const key = [state.folder, state.acct, state.filter, state.q, JSON.stringify(state.sf)].join('|');
  const keepTop = key === listKey ? body.scrollTop : 0;
  listKey = key;
  if (state.loading) {
    body.innerHTML = Array.from({ length: 7 }, (_, i) => `<div class="sk-row"><div class="sk c"></div><div><div class="sk sk-line" style="width:${40 + (i * 13) % 30}%"></div><div class="sk sk-line" style="width:${70 + (i * 7) % 25}%"></div><div class="sk sk-line" style="width:${55 + (i * 11) % 35}%"></div></div></div>`).join('');
    return;
  }
  if (!items.length) { body.innerHTML = emptyState(); return; }
  const q = state.q.trim();
  const anim = state.animRows; state.animRows = false;
  let g = '', html = '', n = 0;
  for (const m of items) {
    const grp = groupOf(m.date);
    if (grp !== g) { html += `<div class="group-h">${grp}</div>`; g = grp; }
    const a = acctById(m.acct);
    const tags = m.tags.map(tagById).filter(Boolean).map(t => `<span class="tagchip" style="--c:${t.color}"><i></i>${esc(t.name)}</span>`).join('');
    const needs = state.prefs.needs && m.ai.kind !== 'none' ? `<span class="ai-badge needs" title="${esc(m.ai.needs)}">${ic(m.ai.kind === 'reply' ? 'reply' : 'check')}${m.ai.kind === 'reply' ? 'Needs reply' : 'Needs action'}</span>` : '';
    const sum = state.prefs.ai ? `<span class="ai-badge" title="Sample AI summary available">${ic('spark')}Summary</span>` : '';
    const showAcct = state.folder === 'inbox' && !state.acct || hasQuery();
    const delay = anim ? ` style="animation-delay:${Math.min(n, 10) * 22}ms"` : '';
    n++;
    html += `<div class="row ${m.unread ? 'unread' : ''} ${state.sel === m.id ? 'sel' : ''} ${anim ? 'enter' : ''}"${delay} data-id="${m.id}" role="button" tabindex="0" aria-label="${esc(m.from.name)}: ${esc(m.subject)}${m.unread ? ', unread' : ''}">
      ${m.unread ? '<i class="udot"></i>' : ''}
      ${av(m.from, '', showAcct ? a.color : '')}
      <div class="row-main">
        <div class="row-l1"><span class="from">${hl(m.folder === 'sent' || m.folder === 'drafts' ? 'To: ' + m.to.map(t => t.name).join(', ') : m.from.name, q)}${m.thread.length ? ` <span class="n">${m.thread.length + 1}</span>` : ''}</span>
          ${m.attachments.length ? `<span class="ico" title="Has attachments">${ic('clip', 'xs')}</span>` : ''}
          <button class="ico ${m.starred ? 'star-on' : ''}" data-star="${m.id}" aria-label="${m.starred ? 'Unstar' : 'Star'}" aria-pressed="${m.starred}">${ic('star', 'xs' + (m.starred ? ' filled' : ''))}</button>
          <span class="time">${rel(m.date)}</span></div>
        <div class="subj">${m.folder === 'drafts' ? '<span class="draft">Draft</span> · ' : ''}${hl(m.subject, q)}</div>
        <div class="prev">${hl(snippetAround(preview(m), q), q)}</div>
        <div class="meta">${needs}${sum}${tags}</div>
      </div></div>`;
  }
  body.innerHTML = html;
  body.scrollTop = keepTop;
}
function emptyState() {
  if (hasQuery()) return `<div class="empty"><div><div class="ill">${ic('search')}</div><h3>No results</h3><p>Nothing in your sample mail matches${state.q ? ` “${esc(state.q)}”` : ' these filters'}. Try fewer filters or another word.</p><button class="btn empty-btn" data-clear-search>Clear search</button></div></div>`;
  if (state.filter !== 'all') return `<div class="empty"><div><div class="ill">${ic(state.filter === 'unread' ? 'mail' : 'star')}</div><h3>No ${state.filter} mail here</h3><p>Switch back to All to see everything in ${esc(listTitle())}.</p><button class="btn" data-filter="all">Show all</button></div></div>`;
  const f = state.folder;
  const map = {
    inbox: ['inbox', 'Inbox zero', 'You’re all caught up. New mail will appear here.'],
    spam: ['spam', 'No spam', 'Nothing suspicious has arrived. Spam would collect here.'],
    trash: ['trash', 'Trash is empty', 'Deleted mail stays here before it is removed.'],
    starred: ['star', 'Nothing starred', 'Star a message to keep it close.'],
  };
  const [i, h, p] = map[f] || ['folder', 'Nothing here yet', 'Messages you move to this folder will show up here.'];
  return `<div class="empty"><div><div class="ill">${ic(i)}</div><h3>${h}</h3><p>${p}</p></div></div>`;
}

/* ---------- Render: reading pane ---------- */
function readHTML() {
  const m = msgs.find(x => x.id === state.sel);
  if (state.loading) return `<div class="read-scroll"><div class="read-inner"><div style="display:flex;gap:14px"><div class="sk" style="width:56px;height:56px;border-radius:50%"></div><div style="flex:1"><div class="sk sk-line" style="width:40%"></div><div class="sk sk-line" style="width:60%"></div></div></div><div class="sk" style="height:28px;width:70%;margin:26px 0 18px"></div><div class="sk" style="height:96px;border-radius:14px;margin-bottom:22px"></div>${'<div class="sk sk-line" style="width:92%"></div>'.repeat(5)}</div></div>`;
  if (!m) return `<div class="empty" style="height:100%"><div><div class="ill">${ic('mail')}</div><h3>No message selected</h3><p>Choose a message from the list to read it here.</p></div></div>`;
  const a = acctById(m.acct);
  const tags = m.tags.map(tagById).filter(Boolean).map(t => `<span class="tagchip" style="--c:${t.color}"><i></i>${esc(t.name)}</span>`).join('');
  const inTrash = m.folder === 'trash';
  let ai = '';
  if (state.prefs.ai) {
    const st = state.summarized[m.id];
    if (m.long && !st) {
      ai = `<div class="summarize-row"><span>This is a long email.</span><button class="btn" data-summarize="${m.id}">${ic('spark', 'sm')}Summarize</button></div>`;
    } else if (st === 'loading') {
      ai = `<div class="ai-card"><div class="ai-top"><span class="ai-spark">${ic('spark')}</span><span class="t">Summarizing…</span></div><div class="ai-loading"><div class="sk sk-line" style="width:92%"></div><div class="sk sk-line" style="width:78%"></div><div class="sk sk-line" style="width:40%"></div></div></div>`;
    } else {
      ai = `<div class="ai-card ${state.aiClosed ? 'closed' : ''}">
        <button class="ai-top" data-toggle-ai aria-expanded="${!state.aiClosed}"><span class="ai-spark">${ic('spark')}</span><span class="t">AI summary <span class="samp">Sample</span></span>${ic('down', 'sm chev')}</button>
        <div class="ai-body"><div><div class="ai-sum">${esc(m.ai.summary)}</div>
          ${state.prefs.needs ? `<div class="ai-needs"><span>What this needs</span><span class="needs-pill ${m.ai.kind === 'none' ? 'none' : ''}">${ic(m.ai.kind === 'reply' ? 'reply' : 'check', 'xs')}${esc(m.ai.needs)}</span></div>` : ''}
        </div></div></div>`;
    }
  }
  const old = [...m.thread].sort((x, y) => x.date - y.date).map((t, i) => {
    const k = m.id + ':' + i, open = state.openOld[k];
    return `<div class="old ${open ? 'open' : ''}"><button class="old-h" data-old="${k}" aria-expanded="${!!open}">${av(t.from, 's32')}<span class="n">${esc(t.from.name)}</span><span class="s">${esc(plain(t.body))}</span><span class="d">${rel(t.date)}</span></button><div class="old-body"><div><div class="body">${t.body}</div></div></div></div>`;
  }).join('');
  const atts = m.attachments.map(f => {
    const ext = f.name.split('.').pop().toUpperCase().slice(0, 4);
    return `<button class="att" data-dl="${esc(f.name)}" title="Download ${esc(f.name)}"><span class="ft">${esc(ext)}</span><span style="min-width:0"><span class="nm">${esc(f.name)}</span><span class="sz">${esc(f.size)}</span></span><span class="dl">${ic('download', 'sm')}</span></button>`;
  }).join('');
  return `<div class="read-scroll"><article class="read-inner">
    <div class="read-head">${av(m.from, 's56')}
      <div class="who"><div class="name">${esc(m.from.name)}</div><div class="addr">${esc(m.from.email)}</div>
        <div class="to">To ${esc(m.to.map(t => t.name).join(', '))}</div></div>
      <div><div class="when">${full(m.date)}</div>
        <div class="read-actions">
          <button class="icon-btn ${m.starred ? 'on' : ''}" data-star="${m.id}" title="${m.starred ? 'Unstar' : 'Star'}" aria-label="Star" aria-pressed="${m.starred}">${ic('star', m.starred ? 'filled' : '')}</button>
          <button class="icon-btn" data-act="reply" title="Reply" aria-label="Reply">${ic('reply')}</button>
          <button class="icon-btn" data-act="forward" title="Forward" aria-label="Forward">${ic('forward')}</button>
          <button class="icon-btn" data-act="archive" title="Archive" aria-label="Archive">${ic('archive')}</button>
          <button class="icon-btn" data-act="delete" title="${inTrash ? 'Delete forever' : 'Delete (move to Trash)'}" aria-label="Delete">${ic('trash')}</button>
        </div></div></div>
    <h2 class="read-subject">${esc(m.subject)}</h2>
    <div class="read-tags"><span class="acct-chip"><span class="dot" style="background:${a.color}"></span>${esc(a.kind)} · ${esc(a.email)}</span>${tags}</div>
    ${ai}
    ${old ? `<div class="thread-count">${m.thread.length + 1} messages in this conversation</div><div class="thread-old">${old}</div>` : ''}
    <div class="body">${m.body}</div>
    ${atts ? `<div class="atts">${atts}</div>` : ''}
    <div class="sample-foot">Sample message for the UI preview. Not real mail.</div>
  </article></div>
  <div class="bar">
    <button class="btn" data-act="reply">${ic('reply', 'sm')}Reply</button>
    <button class="btn" data-act="replyAll">${ic('replyAll', 'sm')}Reply all</button>
    <button class="btn" data-act="forward">${ic('forward', 'sm')}Forward</button>
    <button class="btn ghost" data-act="archive">${ic('archive', 'sm')}Archive</button>
    <button class="btn ghost" data-act="delete">${ic('trash', 'sm')}${inTrash ? 'Delete forever' : 'Delete'}</button>
    <button class="btn ghost" data-act="unread">${ic('mail', 'sm')}Mark unread</button>
    <button class="btn ghost dd" data-act="move" aria-haspopup="menu" aria-expanded="false">${ic('move', 'sm')}Move to…</button>
  </div>`;
}
function renderRead(xfade = false) {
  const el = $('#read');
  const key = state.loading ? '__loading' : String(state.sel);
  const same = el.dataset.key === key;
  const prevTop = el.querySelector('.read-scroll')?.scrollTop || 0;
  let ghost = null;
  if (xfade && !same && el.children.length && !reduceMotion()) {
    ghost = document.createElement('div'); ghost.className = 'xfade';
    [...el.children].forEach(c => { if (!c.classList.contains('xfade')) ghost.append(c.cloneNode(true)); });
  }
  el.innerHTML = readHTML();
  el.dataset.key = key;
  const sc = el.querySelector('.read-scroll');
  if (same && sc) sc.scrollTop = prevTop;
  if (!same) el.querySelector('.read-inner')?.classList.add('fresh');
  if (ghost) {
    el.append(ghost);
    const gs = ghost.querySelector('.read-scroll'); if (gs) gs.scrollTop = prevTop;
    ghost.addEventListener('animationend', () => ghost.remove());
  }
}

/* ---------- Header / pane ---------- */
const PANES = ['mailboxes', 'list', 'reading'];
function setPane(p) {
  if (p === state.pane) return;
  const app = $('#app');
  app.classList.remove('nav-fwd', 'nav-back');
  void app.offsetWidth;
  app.classList.add(PANES.indexOf(p) > PANES.indexOf(state.pane) ? 'nav-fwd' : 'nav-back');
  state.pane = p;
}
function renderTop() {
  $('#app').dataset.pane = state.pane;
  $('#top-title').textContent = state.pane === 'list' ? listTitle() : '';
  $('#back-lbl').textContent = state.pane === 'reading' ? listTitle() : 'Mailboxes';
}
function render() { renderTop(); renderSide(); renderListHead(); renderList(); renderRead(); }
const renderMain = () => { renderTop(); renderSide(); renderList(); renderRead(); };

/* ---------- Loading simulation ---------- */
let loadT;
function load(ms = 450) {
  state.loading = true; renderList(); renderRead();
  clearTimeout(loadT);
  loadT = setTimeout(() => { state.loading = false; state.animRows = true; renderList(); renderRead(); }, ms);
}

/* ---------- Toasts ---------- */
function toast(text, undo) {
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 200); };
  if (undo) t.querySelector('button').onclick = () => { undo(); kill(); };
  const wrap = $('#toasts');
  while (wrap.children.length > 2) wrap.firstElementChild.remove();
  wrap.append(t);
  setTimeout(kill, 4200);
}

/* ---------- Actions ---------- */
const isNarrow = () => matchMedia('(max-width: 860px)').matches;
function select(id) {
  const m = msgs.find(x => x.id === id);
  if (!m) return;
  if (m.folder === 'drafts') { openCompose({ draft: m }); return; }
  const changed = state.sel !== id;
  state.sel = id; m.unread = false;
  if (isNarrow()) setPane('reading');
  renderTop(); renderSide(); renderList(); renderRead(changed && !isNarrow());
  if (changed) $('#read .read-scroll')?.scrollTo(0, 0);
}
function goFolder(f, acct = null) {
  state.folder = f; state.acct = acct; state.q = ''; state.sf = { att: false, unread: false, flagged: false, folder: '', tag: '', date: '' };
  state.showSearchFilters = false; state.filter = 'all';
  if (isNarrow()) setPane('list');
  const first = visible()[0];
  state.sel = !isNarrow() && first ? first.id : null;
  render(); load(380);
}
function act(kind, btn) {
  const m = msgs.find(x => x.id === state.sel);
  if (!m) return;
  const list = visible(), idx = list.findIndex(x => x.id === m.id);
  const nextSel = () => { const l = visible(); state.sel = isNarrow() ? null : (l[Math.min(idx, l.length - 1)]?.id || null); if (isNarrow()) setPane('list'); };
  const moveTo = (to, label) => {
    const from = m.folder; m.folder = to; nextSel(); renderTop(); renderSide(); renderList(); renderRead(true);
    toast(label, () => { m.folder = from; state.sel = m.id; renderMain(); });
  };
  if (kind === 'reply' || kind === 'replyAll' || kind === 'forward') return openCompose({ mode: kind, msg: m });
  if (kind === 'archive') return moveTo('archive', 'Archived');
  if (kind === 'delete') {
    if (m.folder === 'trash') { const i = msgs.indexOf(m); msgs.splice(i, 1); nextSel(); renderTop(); renderSide(); renderList(); renderRead(true); return toast('Deleted forever (sample only)'); }
    return moveTo('trash', 'Moved to Trash');
  }
  if (kind === 'unread') { m.unread = true; state.sel = isNarrow() ? null : m.id; if (isNarrow()) setPane('list'); renderMain(); return toast('Marked as unread'); }
  if (kind === 'move') {
    const safe = [['inbox', 'Inbox', 'inbox'], ['archive', 'Archive', 'archive']].filter(([id]) => id !== m.folder);
    const custom = S.customFolders.filter(f => f.id !== m.folder);
    const items = [{ header: 'Move to' }, ...safe.map(([v, label, i]) => ({ v, label, icon: ic(i) }))];
    if (custom.length) items.push({ sep: true }, ...custom.map(f => ({ v: f.id, label: f.name, icon: ic('folder') })));
    if (m.folder !== 'spam') items.push({ sep: true }, { v: 'spam', label: 'Spam', icon: ic('spam'), danger: true });
    openMenu(btn, items, v => moveTo(v, 'Moved to ' + folderName(v)), { label: 'Move to folder' });
  }
}

/* ---------- Dropdowns (all open the shared menu) ---------- */
const SYNC_OPTS = { sync: [['1', 'Every minute'], ['5', 'Every 5 min'], ['15', 'Every 15 min'], ['60', 'Hourly']], days: [['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'Last year'], ['all', 'All mail']] };
function openDropdown(btn) {
  const [kind, a, b] = btn.dataset.dd.split(':');
  if (kind === 'sf') {
    const key = a, cur = state.sf[key];
    let items;
    if (key === 'folder') items = [{ v: '', label: 'Any folder', icon: ic('all') }, { sep: true }, ...FOLDERS.filter(f => f.id !== 'all').map(f => ({ v: f.id, label: f.name, icon: ic(f.icon) })), { sep: true }, ...S.customFolders.map(f => ({ v: f.id, label: f.name, icon: ic('folder') }))];
    if (key === 'tag') items = [{ v: '', label: 'Any tag', icon: ic('tag') }, ...(S.tags.length ? [{ sep: true }] : []), ...S.tags.map(t => ({ v: t.id, label: t.name, icon: `<span class="tag-dot" style="background:${t.color};margin:0"></span>` }))];
    if (key === 'date') items = DATE_OPTS.map(([v, label], i) => ({ v, label, icon: ic(i ? 'cal' : 'clock') }));
    items.forEach(it => { if (!it.sep) it.checked = it.v === cur; });
    openMenu(btn, items, v => { state.sf[key] = v; renderSide(); renderListHead(); renderList(); $(`[data-dd="sf:${key}"]`)?.focus({ preventScroll: true }); }, { label: key });
  }
  if (kind === 'from') {
    const items = S.accounts.filter(x => x.connected).map(x => ({ v: x.id, label: `${x.name} · ${x.kind}`, sub: x.email, icon: av(x, 's24'), checked: state.compose.acct === x.id }));
    openMenu(btn, items, v => { state.compose.acct = v; const x = acctById(v); btn.querySelector('span').textContent = `${x.name} · ${x.email}`; autosave(); }, { label: 'Send from' });
  }
  if (kind === 'sync') {
    const acc = acctById(a);
    const items = SYNC_OPTS[b].map(([v, label]) => ({ v, label, icon: ic(b === 'sync' ? 'clock' : 'cal'), checked: acc[b] === v }));
    openMenu(btn, items, v => { acc[b] = v; renderSettings(); toast('Sync setting saved (sample)'); }, { label: 'Sync' });
  }
}

/* ---------- Overlays (compose sheet, settings) ---------- */
function showOverlay(root, paint) {
  root.classList.remove('leave'); root.classList.add('enter');   // start hidden before the first paint
  paint();
  void root.offsetWidth;
  requestAnimationFrame(() => root.classList.remove('enter'));
}
function hideOverlay(root, done) {
  closeMenu(true);
  if (reduceMotion()) { done(); return; }
  root.classList.add('leave');
  setTimeout(() => { done(); root.classList.remove('leave'); }, 240);
}

/* ---------- Compose ---------- */
let saveT;
function openCompose({ mode, msg, draft } = {}) {
  const sig = state.prefs.signature ? `\n\n${state.prefs.signature}` : '';
  let c = { to: [], cc: [], bcc: [], showCc: false, subject: '', body: sig, acct: state.acct || 'g', atts: [], saved: '', draftId: null };
  if (!acctById(c.acct)?.connected) c.acct = (S.accounts.find(a => a.connected) || S.accounts[0]).id;
  if (msg) {
    c.acct = msg.acct;
    const reSubj = msg.subject.replace(/^(re|fwd):\s*/i, '');
    if (mode === 'forward') { c.subject = 'Fwd: ' + reSubj; c.body = sig + `\n\n---------- Forwarded message ----------\nFrom: ${msg.from.name} <${msg.from.email}>\nSubject: ${msg.subject}\n\n${plain(msg.body)}`; c.atts = msg.attachments.map(a => ({ ...a })); }
    else {
      c.subject = 'Re: ' + reSubj; c.to = [{ ...msg.from }];
      if (mode === 'replyAll') c.cc = msg.to.filter(t => !S.accounts.some(a => a.email === t.email)).map(t => ({ ...t }));
      if (c.cc.length) c.showCc = true;
      c.body = sig + `\n\nOn ${full(msg.date)}, ${msg.from.name} wrote:\n> ${plain(msg.body).slice(0, 400)}`;
    }
  }
  if (draft) { c = { ...c, to: draft.to.map(t => ({ ...t })), subject: draft.subject, body: plain(draft.body), acct: draft.acct, draftId: draft.id, saved: 'Saved' }; }
  state.compose = c;
  closeMenu(true);
  showOverlay($('#compose-root'), renderCompose);
  setTimeout(() => (c.to.length ? $('#c-body') : $('#c-to-input'))?.focus({ preventScroll: true }), 60);
}
function closeCompose(after) {
  if (!state.compose || state.compose.closing) return;
  state.compose.closing = true;
  hideOverlay($('#compose-root'), () => { state.compose = null; renderCompose(); after?.(); });
}
function autosave() {
  const c = state.compose; if (!c) return;
  c.saved = 'Saving…'; updateSaved();
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    if (!state.compose || state.compose.closing) return;
    let d = msgs.find(m => m.id === c.draftId);
    if (!d) {
      d = { id: 'd' + Date.now(), acct: c.acct, folder: 'drafts', unread: false, starred: false, tags: [], attachments: [], thread: [], from: { ...S.me }, ai: { summary: 'An unsent draft.', needs: 'Action: finish and send the draft', kind: 'action' } };
      msgs.push(d); c.draftId = d.id;
    }
    Object.assign(d, { acct: c.acct, to: c.to.length ? c.to : [{ name: '(no recipient)', email: '' }], subject: c.subject || '(no subject)', body: `<p>${esc(c.body).replace(/\n/g, '<br>')}</p>`, date: new Date(), attachments: c.atts });
    c.saved = 'Saved'; updateSaved(); renderSide();
    if (state.folder === 'drafts') renderList();
  }, 700);
}
function updateSaved() { const s = $('#c-saved'); if (s && state.compose) s.innerHTML = state.compose.saved === 'Saved' ? `${ic('check', 'xs')}Saved` : esc(state.compose.saved); }
function chipsHTML(list, field) { return list.map((r, i) => `<span class="rchip">${av(r, 's24')}<span class="t">${esc(r.name || r.email)}</span><button data-rm="${field}:${i}" aria-label="Remove ${esc(r.name || r.email)}">${ic('x', 'xs')}</button></span>`).join(''); }
function composeHTML(c) {
  const from = acctById(c.acct);
  const rf = (field, label) => `<div class="field"><label for="c-${field}-input">${label}</label><div class="to-wrap" data-field="${field}">${chipsHTML(c[field], field)}<input id="c-${field}-input" data-rinput="${field}" autocomplete="off" role="combobox" aria-autocomplete="list" placeholder="${c[field].length ? '' : 'Name or email'}"></div>${field === 'to' && !c.showCc ? '<button class="cc-toggle" data-cc>Cc/Bcc</button>' : ''}</div>`;
  return `<div class="scrim" data-close-compose></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label="New message">
    <div class="sheet-h"><h2>${c.subject ? esc(c.subject) : 'New message'}</h2><span class="saved" id="c-saved"></span><button class="icon-btn" data-close-compose aria-label="Close">${ic('x')}</button></div>
    <div class="field"><label>From</label><button class="dd dd-field" data-dd="from" aria-haspopup="menu" aria-expanded="false"><span>${esc(from.name)} · ${esc(from.email)}</span>${ic('down', 'chev')}</button></div>
    ${rf('to', 'To')}${c.showCc ? rf('cc', 'Cc') + rf('bcc', 'Bcc') : ''}
    <div class="field"><label for="c-subj">Subject</label><input id="c-subj" value="${esc(c.subject)}" placeholder="Subject"></div>
    <textarea class="compose-body" id="c-body" placeholder="Write your message…" aria-label="Message">${esc(c.body)}</textarea>
    ${c.atts.length ? `<div class="compose-atts">${c.atts.map((a, i) => `<span class="rchip" style="padding-left:10px">${ic('clip', 'xs')}<span class="t">${esc(a.name)}</span> <span style="color:var(--ink3);white-space:nowrap">${esc(a.size)}</span><button data-rm-att="${i}" aria-label="Remove attachment">${ic('x', 'xs')}</button></span>`).join('')}</div>` : ''}
    <div class="sheet-f"><label class="btn ghost" style="cursor:pointer">${ic('clip', 'sm')}Attach<input type="file" id="c-file" multiple hidden></label>
      <span class="spacer"></span>
      <button class="btn ghost" data-discard>Discard</button>
      <button class="btn primary" data-send>${ic('send', 'sm')}Send</button></div>
  </div>`;
}
function renderCompose() {
  $('#compose-root').innerHTML = state.compose ? composeHTML(state.compose) : '';
  updateSaved();
}
const fmtSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
function addRecipient(field, text) {
  const c = state.compose; text = text.trim().replace(/,$/, '');
  if (!text) return;
  const known = S.contacts.find(p => p.email.toLowerCase() === text.toLowerCase() || p.name.toLowerCase() === text.toLowerCase());
  c[field].push(known ? { ...known } : { name: text, email: text });
  closeMenu(true);
  rerenderCompose(field); autosave();
}
function rerenderCompose(focusField) {
  const body = $('#c-body')?.value, subj = $('#c-subj')?.value;
  if (body != null) state.compose.body = body;
  if (subj != null) state.compose.subject = subj;
  renderCompose();
  if (focusField) $(`#c-${focusField}-input`)?.focus({ preventScroll: true });
}
function showSugg(field, input) {
  const v = input.value.trim().toLowerCase();
  if (!v) { if (MENU.combo) closeMenu(); return; }
  const hits = S.contacts.filter(p => (p.name + ' ' + p.email).toLowerCase().includes(v) && !state.compose[field].some(r => r.email === p.email)).slice(0, 5);
  if (!hits.length) { if (MENU.combo) closeMenu(true); return; }
  const wrap = input.closest('.to-wrap');
  openMenu(input, hits.map(p => ({ v: p.email, label: p.name, sub: p.email, icon: av(p, 's24') })), email => addRecipient(field, email), { combo: true, rectEl: wrap, label: 'Suggestions' });
}

/* ---------- Settings ---------- */
const SET_NAV = [['profile', 'Profile', 'user'], ['accounts', 'Accounts', 'at'], ['appearance', 'Appearance', 'contrast'], ['notifications', 'Notifications', 'bell'], ['tags', 'Tags', 'tag'], ['ai', 'AI', 'spark'], ['about', 'About', 'info']];
const TAG_COLORS = ['#6B9AF0', '#4DBDB3', '#E0AE57', '#E57FA6', '#A58BEF', '#8DBA78', '#EC7067', '#A3A3A3'];
const tog = (key, on, label) => `<button class="tog ${on ? 'on' : ''}" data-tog="${key}" role="switch" aria-checked="${on}" aria-label="${esc(label)}"></button>`;
const k = (label, sub) => `<div class="k"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
const row = (label, sub, ctl, lead = '') => `<div class="set-row">${lead}${k(label, sub)}${ctl}</div>`;
const group = (h, rows, foot) => `<section class="group">${h ? `<div class="group-h">${h}</div>` : ''}<div class="card">${rows}</div>${foot ? `<div class="group-f">${foot}</div>` : ''}</section>`;
const optRows = (key, opts, cur) => opts.map(([v, l, sub, dis]) => `<button class="set-row" role="radio" aria-checked="${String(cur) === String(v)}" data-pref="${key}" data-val="${v}" ${dis ? 'disabled' : ''}>${k(l, sub)}<span class="ck">${String(cur) === String(v) ? ic('check') : ''}</span></button>`).join('');
const ddPill = (dd, label) => `<button class="dd dd-pill" data-dd="${dd}" aria-haspopup="menu" aria-expanded="false">${esc(label)}${ic('down', 'chev')}</button>`;
function settingsBody() {
  const sec = state.settings.sec, p = state.prefs;
  if (sec === 'profile') return `<h3>Profile</h3><p class="lead">How you appear to the people you write to.</p>
    <section class="group"><div class="card"><div class="profile-top">${av(S.me, 's64')}<div class="k"><b>${esc(S.me.name)}</b><span>${esc(S.me.email)}</span></div><button class="btn" data-soon="Photo upload">Change photo</button></div></div></section>
    ${group('Details', row('Name', '', `<input class="inp inline" id="pf-name" value="${esc(S.me.name)}" aria-label="Name">`) + row('Email', '', `<span class="v">${esc(S.me.email)}</span>`))}
    ${group('Signature', `<div class="set-row stack"><textarea class="inp" id="pf-sig" aria-label="Signature">${esc(p.signature)}</textarea></div>`, 'Added to the end of new messages. Sample profile: changes stay in this tab.')}`;
  if (sec === 'accounts') return `<h3>Accounts</h3><p class="lead">Mail from every connected account appears in one inbox.</p>
    ${group('Connected', S.accounts.map(a => row(`${esc(a.name)} · ${esc(a.kind)}`, a.connected ? esc(a.email) : 'Disconnected', `<button class="btn ${a.connected ? 'danger' : 'primary'}" data-conn="${a.id}">${a.connected ? 'Disconnect' : 'Reconnect'}</button>`, av(a, 's32', a.color))).join(''), 'Both accounts are samples.')}
    ${S.accounts.map(a => group(`Sync · ${esc(a.email)}`, row('Check for mail', '', ddPill(`sync:${a.id}:sync`, SYNC_OPTS.sync.find(o => o[0] === a.sync)[1])) + row('Sync history', '', ddPill(`sync:${a.id}:days`, SYNC_OPTS.days.find(o => o[0] === a.days)[1])))).join('')}
    ${group('Add an account', [['G', 'Gmail'], ['P', 'Proton Mail'], ['@', 'Other (IMAP)']].map(([l, n]) => row(n, '', `<button class="btn" data-soon="Connecting ${n}">Connect</button>`, `<span class="provider">${l}</span>`)).join(''), 'Real connections come in a later step. These rows are the surfaces they will use.')}`;
  if (sec === 'appearance') return `<h3>Appearance</h3><p class="lead">Make the list as calm or as dense as you like.</p>
    ${group('Theme', optRows('theme', [['dark', 'Dark'], ['light', 'Light', 'Coming in a later step', true]], 'dark'))}
    ${group('Density', optRows('density', [['comfortable', 'Comfortable', 'More room around each message'], ['compact', 'Compact', 'Fit more messages on screen']], p.density))}
    ${group('Preview lines', optRows('lines', [[0, 'None'], [1, '1 line'], [2, '2 lines']], p.lines), 'Lines of message text under each subject.')}`;
  if (sec === 'notifications') return `<h3>Notifications</h3><p class="lead">Quiet by default.</p>
    ${group('General', row('New mail alerts', 'Alert when new mail arrives', tog('notify', p.notify, 'New mail alerts')) + row('Sound', 'Play a soft sound with alerts', tog('sound', p.sound, 'Sound')))}
    ${group('Per account', S.accounts.map(a => row(esc(a.email), a.kind, tog('acct:' + a.id, p.notifyAcct[a.id] && p.notify, 'Alerts for ' + a.email), av(a, 's32', a.color))).join(''), 'Preview only: no alerts are sent.')}`;
  if (sec === 'tags') {
    const ed = state.settings.editTag;
    const rows = S.tags.length ? S.tags.map(t => ed === t.id
      ? `<div class="set-row stack"><input class="inp" id="tag-name" value="${esc(t.name)}" aria-label="Tag name"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between"><div class="swatches">${TAG_COLORS.map(c => `<button class="sw ${t.color === c ? 'on' : ''}" style="--c:${c}" data-tag-color="${t.id}:${c}" aria-label="Color ${c}" aria-pressed="${t.color === c}"><i></i></button>`).join('')}</div><button class="btn primary" data-tag-save="${t.id}">Done</button></div></div>`
      : row(esc(t.name), `${msgs.filter(m => m.tags.includes(t.id)).length} messages`, `<button class="btn ghost" data-tag-edit="${t.id}">Edit</button><button class="btn ghost danger" data-tag-del="${t.id}">Delete</button>`, `<span class="tag-dot" style="background:${t.color}"></span>`)).join('')
      : `<div class="empty" style="padding:36px 16px"><div><div class="ill">${ic('tag')}</div><h3>No tags yet</h3><p>Create a tag to group related mail.</p></div></div>`;
    return `<h3>Tags</h3><p class="lead">Tags are the only color in Letter, so keep them few.</p>
    ${group('Your tags', rows)}
    ${group('New tag', `<div class="set-row"><input class="inp" id="new-tag" placeholder="Tag name" aria-label="New tag name" style="flex:1"><button class="btn primary" data-tag-add>${ic('plus', 'sm')}Add tag</button></div>`)}`;
  }
  if (sec === 'ai') return `<h3>AI</h3><p class="lead">Short summaries and a clear next step for each email.</p>
    ${group('Summaries', row('Summaries', 'Summary card and list badge', tog('ai', p.ai, 'Summaries')) + row('What it needs', 'Needs reply and Needs action badges', tog('needs', p.needs, 'What it needs')), 'No AI is connected yet. Every summary you see is hand-written sample text.')}`;
  if (sec === 'about') return `<h3>About</h3><p class="lead">Letter is a working title.</p>
    ${group('App', row('Version', '', '<span class="v">0.1.0 · UI preview</span>') + row('Accounts', '', `<span class="v">${S.accounts.filter(a => a.connected).length} sample accounts</span>`) + row('Data', '', '<span class="v">Sample only</span>'), 'Nothing is sent or stored.')}
    ${group('Preview states', row('Empty inbox', 'Show the Inbox with no mail', tog('demoEmpty', state.demoEmpty, 'Empty inbox')) + row('Loading state', 'Skeletons for 3 seconds', '<button class="btn" data-demo-load>Show</button>'), 'For design review.')}`;
  return '';
}
function settingsHTML() {
  const sec = state.settings.sec;
  return `<div class="settings" role="dialog" aria-modal="true" aria-label="Settings">
    <header class="top"><button class="back" data-close-settings>${ic('left')}Mail</button><h2>Settings</h2><span class="spacer"></span><span class="pill-sample">Sample data</span></header>
    <div class="set-cols"><nav class="set-nav" aria-label="Settings sections">${SET_NAV.map(([id, n, i]) => `<button class="nav ${sec === id ? 'sel' : ''}" data-set-sec="${id}" aria-current="${sec === id}">${ic(i)}<span class="lbl">${n}</span></button>`).join('')}</nav>
    <div class="set-main"><div class="set-inner">${settingsBody()}</div></div></div></div>`;
}
function renderSettings(fresh = false) {
  const root = $('#settings-root');
  if (!state.settings) { root.innerHTML = ''; return; }
  const top = root.querySelector('.set-main')?.scrollTop || 0;
  const navLeft = root.querySelector('.set-nav')?.scrollLeft || 0;
  root.innerHTML = settingsHTML();
  root.querySelector('.set-nav').scrollLeft = navLeft;
  if (fresh) root.querySelector('.set-inner').classList.add('fresh');
  else root.querySelector('.set-main').scrollTop = top;
}
let lastFocus = null;
function openSettings(sec) {
  closeMenu(true);
  if (state.settings) { state.settings.sec = sec; state.settings.editTag = null; renderSettings(true); return; }
  lastFocus = document.activeElement;
  state.settings = { sec };
  showOverlay($('#settings-root'), () => renderSettings());
  $('#settings-root .nav.sel')?.focus({ preventScroll: true });
}
function closeSettings() {
  if (!state.settings || state.settings.closing) return;
  state.settings.closing = true;
  hideOverlay($('#settings-root'), () => {
    state.settings = null; renderSettings();
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  });
}

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-id], [data-close-compose]');
  if (!t || t.closest('.menu')) return;
  const d = t.dataset;
  if (d.dd) return openDropdown(t);
  if (d.star) { e.stopPropagation(); const m = msgs.find(x => x.id === d.star); m.starred = !m.starred; renderSide(); renderList(); renderRead(); return; }
  if (d.id) return select(d.id);
  if (d.folder) return goFolder(d.folder);
  if (d.acct) { const a = acctById(d.acct); if (!a.connected) return openSettings('accounts'); return goFolder('inbox', state.acct === d.acct ? null : d.acct); }
  if ('addAccount' in d) return openSettings('accounts');
  if (d.openSettings) return openSettings(d.openSettings);
  if ('closeSettings' in d) return closeSettings();
  if (d.setSec) { if (state.settings.sec === d.setSec) return; state.settings.sec = d.setSec; state.settings.editTag = null; renderSettings(true); $('#settings-root .set-main').scrollTop = 0; return; }
  if (d.filter) { state.filter = d.filter; renderListHead(); renderList(); return; }
  if (d.sft) { state.sf[d.sft] = !state.sf[d.sft]; renderSide(); renderListHead(); renderList(); $(`[data-sft="${d.sft}"]`)?.focus({ preventScroll: true }); return; }
  if ('clearSearch' in d) { state.q = ''; state.sf = { att: false, unread: false, flagged: false, folder: '', tag: '', date: '' }; state.showSearchFilters = false; render(); return; }
  if ('compose' in d) return openCompose();
  if ('back' in d) { const to = state.pane === 'reading' ? 'list' : 'mailboxes'; setPane(to); if (to === 'list') state.sel = null; renderMain(); return; }
  if (d.act) return act(d.act, t);
  if ('toggleAi' in d) { state.aiClosed = !state.aiClosed; $('.ai-card')?.classList.toggle('closed', state.aiClosed); t.setAttribute('aria-expanded', !state.aiClosed); return; }
  if (d.summarize) { state.summarized[d.summarize] = 'loading'; renderRead(); setTimeout(() => { state.summarized[d.summarize] = 'done'; if (state.sel === d.summarize) renderRead(); }, 1100); return; }
  if (d.old) { state.openOld[d.old] = !state.openOld[d.old]; t.parentElement.classList.toggle('open', state.openOld[d.old]); t.setAttribute('aria-expanded', state.openOld[d.old]); return; }
  if (d.dl) return toast(`“${d.dl}” is a sample attachment, so there is no file to download yet.`);
  // compose
  if ('closeCompose' in d) { const had = state.compose?.draftId; return closeCompose(() => { if (had) toast('Draft saved'); }); }
  if ('cc' in d) { state.compose.showCc = true; rerenderCompose('cc'); return; }
  if (d.rm) { const [f, i] = d.rm.split(':'); state.compose[f].splice(+i, 1); rerenderCompose(f); autosave(); return; }
  if (d.rmAtt) { state.compose.atts.splice(+d.rmAtt, 1); rerenderCompose(); autosave(); return; }
  if ('discard' in d) { const c = state.compose; clearTimeout(saveT); if (c.draftId) { const i = msgs.findIndex(m => m.id === c.draftId); if (i >= 0) msgs.splice(i, 1); } return closeCompose(() => { renderMain(); toast('Draft discarded'); }); }
  if ('send' in d) {
    const c = state.compose; c.body = $('#c-body').value; c.subject = $('#c-subj').value;
    const pending = $('#c-to-input').value.trim(); if (pending) addRecipient('to', pending);
    if (!state.compose.to.length) { toast('Add at least one recipient'); return; }
    clearTimeout(saveT);
    let d0 = msgs.find(m => m.id === c.draftId);
    if (!d0) { d0 = { id: 's' + Date.now(), unread: false, starred: false, tags: [], thread: [], from: { ...S.me } }; msgs.push(d0); }
    Object.assign(d0, { folder: 'sent', acct: c.acct, to: c.to, subject: c.subject || '(no subject)', body: `<p>${esc(c.body).replace(/\n/g, '<br>')}</p>`, date: new Date(), attachments: c.atts, ai: { summary: 'A message you sent.', needs: 'No action needed', kind: 'none' } });
    return closeCompose(() => { renderMain(); toast('Added to Sent. This is a preview, so nothing was actually sent.'); });
  }
  // settings
  if (d.tog) {
    const key = d.tog, on = !t.classList.contains('on');
    t.classList.toggle('on', on); t.setAttribute('aria-checked', on);   // animate the switch in place
    setTimeout(() => {
      if (key === 'demoEmpty') { state.demoEmpty = on; state.sel = null; }
      else if (key.startsWith('acct:')) state.prefs.notifyAcct[key.slice(5)] = on;
      else state.prefs[key] = on;
      renderSettings(); renderMain();
    }, 200);
    return;
  }
  if (d.pref) { if (t.disabled) return; state.prefs[d.pref] = d.pref === 'lines' ? +d.val : d.val; renderSettings(); renderList(); $(`[data-pref="${d.pref}"][data-val="${d.val}"]`)?.focus({ preventScroll: true }); return; }
  if (d.conn) { const a = acctById(d.conn); a.connected = !a.connected; if (!a.connected && state.acct === a.id) state.acct = null; if (msgs.find(m => m.id === state.sel)?.acct === a.id && !a.connected) state.sel = null; renderSettings(); renderMain(); toast(a.connected ? `${a.email} reconnected (sample)` : `${a.email} disconnected (sample). Its mail is hidden.`); return; }
  if (d.soon) return toast(`${d.soon} comes in a later step.`);
  if (d.tagEdit) { state.settings.editTag = d.tagEdit; renderSettings(); $('#tag-name')?.focus(); return; }
  if (d.tagColor) { const [id, c] = d.tagColor.split(':'); const tg = tagById(id); const nm = $('#tag-name')?.value; if (nm) tg.name = nm; tg.color = c; renderSettings(); renderMain(); return; }
  if (d.tagSave) { const tg = tagById(d.tagSave); const nm = $('#tag-name').value.trim(); if (nm) tg.name = nm; state.settings.editTag = null; renderSettings(); render(); return; }
  if (d.tagDel) {
    const i = S.tags.findIndex(x => x.id === d.tagDel); const [tg] = S.tags.splice(i, 1);
    const had = msgs.filter(m => m.tags.includes(tg.id)); had.forEach(m => m.tags = m.tags.filter(x => x !== tg.id));
    if (state.folder === 'tag:' + tg.id) state.folder = 'inbox';
    renderSettings(); renderMain();
    toast(`Deleted “${tg.name}”`, () => { S.tags.splice(i, 0, tg); had.forEach(m => m.tags.push(tg.id)); renderSettings(); renderMain(); });
    return;
  }
  if ('tagAdd' in d) {
    const inp = $('#new-tag'); const nm = inp.value.trim(); if (!nm) { inp.focus(); return; }
    S.tags.push({ id: 't' + Date.now(), name: nm, color: TAG_COLORS[S.tags.length % TAG_COLORS.length] });
    renderSettings(); renderMain(); return;
  }
  if ('demoLoad' in d) { closeSettings(); load(3000); return; }
});

document.addEventListener('keydown', e => {
  if (MENU.el) {
    const keys = { ArrowDown: [1], ArrowUp: [-1], Home: [0, 'home'], End: [0, 'end'] };
    if (keys[e.key]) { e.preventDefault(); return moveMenuFocus(...keys[e.key]); }
    if (e.key === 'Escape') { e.preventDefault(); const a = MENU.anchor; closeMenu(); if (a?.isConnected) a.focus({ preventScroll: true }); return; }
    if (e.key === 'Tab' && !MENU.combo) { closeMenu(); return; }
    if (MENU.combo && e.key === 'Enter') {
      const rows = menuRows(); const i = rows.findIndex(r => r.classList.contains('active'));
      if (i >= 0) { e.preventDefault(); pickMenu(+rows[i].dataset.i); return; }
    }
  }
  if (e.key === 'Escape') {
    if (state.compose) return closeCompose();
    if (state.settings) return closeSettings();
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.row')) { e.preventDefault(); select(e.target.dataset.id); }
  const ri = e.target.dataset?.rinput;
  if (ri && (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') && e.target.value.trim()) { e.preventDefault(); addRecipient(ri, e.target.value); }
  if (ri && e.key === 'Backspace' && !e.target.value && state.compose[ri].length) { state.compose[ri].pop(); rerenderCompose(ri); autosave(); }
  if (e.target.id === 'new-tag' && e.key === 'Enter') document.querySelector('[data-tag-add]')?.click();
});

let qT;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') {
    state.q = t.value; clearTimeout(qT);
    qT = setTimeout(() => {
      const pos = t.selectionStart;
      renderSide(); renderListHead(); renderList();
      const ni = $('#q'); ni.focus(); ni.setSelectionRange(pos, pos);
      if (isNarrow() && state.pane === 'mailboxes') { setPane('list'); renderTop(); }
    }, 120);
    return;
  }
  if (t.dataset.rinput) { showSugg(t.dataset.rinput, t); return; }
  if (t.id === 'c-subj' || t.id === 'c-body') { state.compose[t.id === 'c-subj' ? 'subject' : 'body'] = t.value; if (t.id === 'c-subj') $('.sheet-h h2').textContent = t.value || 'New message'; autosave(); return; }
  if (t.id === 'pf-sig') { state.prefs.signature = t.value; return; }
  if (t.id === 'pf-name') { S.me.name = t.value || 'Alex Rivera'; renderSide(); const b = $('.profile-top .k b'); if (b) b.textContent = S.me.name; return; }
});
document.addEventListener('focusin', e => { if (e.target.id === 'q' && !state.showSearchFilters) { state.showSearchFilters = true; renderListHead(); const ni = $('#q'); ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'c-file') { [...t.files].forEach(f => state.compose.atts.push({ name: f.name, size: fmtSize(f.size) })); rerenderCompose(); autosave(); }
});
// Leaving the search box empty collapses the filter row
document.addEventListener('pointerdown', e => { if (state.showSearchFilters && !hasQuery() && !e.target.closest('.list-head, .menu')) { state.showSearchFilters = false; renderListHead(); } });

matchMedia('(max-width: 860px)').addEventListener('change', ev => {
  if (!ev.matches) { if (!state.sel) state.sel = visible()[0]?.id || null; }
  else state.pane = state.sel ? 'reading' : 'list';
  render();
});

/* ---------- Boot ---------- */
if (!isNarrow()) state.sel = visible()[0]?.id || null;
render();
setTimeout(() => { state.loading = false; state.animRows = true; renderList(); renderRead(); }, 650);
}
