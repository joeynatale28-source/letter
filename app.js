/* Letter — mail client UI. Content comes from data.js until real accounts are connected. */
{
const S = window.MAIL_DATA;
/* Real accounts plug in through window.LetterHooks (letter-cloud.js). With no hooks, everything below works on data.js as before. */
const H = () => window.LetterHooks || {};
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
  lock: '<rect width="16" height="11" x="4" y="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7z"/><path d="M7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
  italic: '<path d="M14 5h-4M14 19h-4M14.5 5 9.5 19"/>',
  underline: '<path d="M7 4v7a5 5 0 0 0 10 0V4"/><path d="M5 20h14"/>',
  textSize: '<path d="M4 18 8.5 6 13 18M5.5 14h6"/><path d="M15 18l2.75-7 2.75 7M15.8 16h3.9"/>',
  ul: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  ol: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5h1.5v4M4 9h3M4 14.5c0-.8.7-1.5 1.5-1.5S7 13.7 7 14.4c0 1.1-3 1.8-3 3.6h3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  quote: '<path d="M6 17c-1.7 0-3-1.3-3-3V9a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6M16 17c-1.7 0-3-1.3-3-3V9a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/>',
  clear: '<path d="M4 7V5h12v2M10 5l-3 14M7 19h4"/><path d="m15 13 6 6M21 13l-6 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
};
const ic = (n, cls = '') => `<svg class="svg ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

/* ---------- State ---------- */
const now = new Date();
const msgs = S.messages.map(m => ({
  ...m,
  date: new Date(now - m.ago * 60000),
  thread: (m.thread || []).map(t => ({ ...t, date: new Date(now - t.ago * 60000) })),
}));
const EMPTY_SF = () => ({ att: false, unread: false, flagged: false, folder: '', tag: '', date: '' });
const state = {
  folder: 'inbox', acct: null, filter: 'all', q: '', sf: EMPTY_SF(),
  showSearchFilters: false, sel: null, pane: 'mailboxes', loading: true, aiClosed: false, summarized: {}, animRows: false,
  openOld: {}, compose: null, settings: null,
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
  return m.folder === f || (m.labels || []).includes(f);
};
const folderName = f => f.startsWith('tag:') ? (tagById(f.slice(4))?.name || 'Tag') : (FOLDERS.find(x => x.id === f) || S.customFolders.find(x => x.id === f) || { name: 'Mail' }).name;
const countIn = f => msgs.filter(m => inFolder(m, f)).length;
const unreadIn = f => msgs.filter(m => inFolder(m, f) && m.unread).length;

/* ---------- Time ---------- */
const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const today0 = day0(now), DAY = 864e5;
const fmtTime = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const fmtDay = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
const rel = d => {
  const t = day0(d);
  if (t === today0) return fmtTime(d);
  if (t === today0 - DAY) return 'Yesterday';
  return fmtDay(d);
};
const full = d => d.toLocaleDateString('en-US', { weekday: 'short' }) + ', ' + fmtDay(d) + ' at ' + fmtTime(d);
const groupOf = d => {
  const t = day0(d);
  if (t === today0) return 'Today';
  if (t === today0 - DAY) return 'Yesterday';
  if (t > today0 - 7 * DAY) return 'Earlier this week';
  return 'Earlier';
};

/* ---------- Avatars: initials on one tone, one fixed size per context ---------- */
const initials = n => (n || '?').replace(/[^A-Za-z\s]/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const av = (p, size = '', badge = '') => `<span class="av ${size}" title="${esc(p.name)}" aria-hidden="true">${esc(initials(p.name))}${badge ? `<i class="badge" style="background:${badge}"></i>` : ''}</span>`;

/* ---------- Search ---------- */
const hasQuery = () => state.q.trim() || Object.entries(state.sf).some(([, v]) => v);
const plain = h => h.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+([.,;:!?])/g, '$1').replace(/\s+/g, ' ').trim();
const preview = m => plain(m.body);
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
  const start = text.lastIndexOf(' ', i - 20);
  return '…' + text.slice(start + 1);
};
function visible() {
  const q = state.q.trim().toLowerCase();
  let list;
  if (hasQuery()) {
    const f = state.sf;
    list = msgs.filter(m => live(m) && (f.folder ? inFolder(m, f.folder) : m.folder !== 'trash' && m.folder !== 'spam'))
      .filter(m => !q || m._hit === q || [m.from.name, m.from.email, m.subject, plain(m.body)].join(' ').toLowerCase().includes(q))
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

/* ---------- Clean truncation: whole words + "…", never mid-word or mid-number ---------- */
function fitWords(el) {
  const fullText = el.dataset.full ?? el.textContent;
  el.dataset.full = fullText;
  const q = el.dataset.q || '';
  const set = t => { el.innerHTML = hl(t, q); };
  set(fullText);
  const over = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
  if (!el.clientWidth || !over()) return;
  const words = fullText.split(' ');
  let lo = 1, hi = words.length - 1, best = 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    set(words.slice(0, mid).join(' ').replace(/[\s,;:.–—-]+$/, '') + '…');
    if (over()) hi = mid - 1; else { best = mid; lo = mid + 1; }
  }
  set(words.slice(0, best).join(' ').replace(/[\s,;:.–—-]+$/, '') + '…');
}
const fitAll = root => root?.querySelectorAll('.fit').forEach(fitWords);
let fitT;
addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { fitAll($('#list-body')); fitAll($('#read')); }, 120); });

/* ---------- Shared popup menu ----------
   Every popup in the app goes through openMenu(): same panel, same rows, same motion,
   same positioning (flips up / sideways to stay on screen) and same keyboard behaviour. */
let MENU = {};
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Glide: one highlight per group that slides from the old choice to the new one
   (sidebar, settings rail, segmented controls), instead of jumping. */
const GLIDE = {};
function glide(container, selector, key) {
  if (!container) return;
  container.classList.add('has-glide');
  let g = container.querySelector(':scope > .glide');
  if (!g) { g = document.createElement('span'); g.className = 'glide'; g.setAttribute('aria-hidden', 'true'); container.prepend(g); }
  const t = container.querySelector(selector);
  if (!t) { g.style.opacity = 0; GLIDE[key] = null; return; }
  if (!t.offsetWidth) return;   // hidden pane: measure next time it shows
  const r = t.getBoundingClientRect(), c = container.getBoundingClientRect();
  const pos = { x: r.left - c.left + container.scrollLeft - container.clientLeft, y: r.top - c.top + container.scrollTop - container.clientTop, w: r.width, h: r.height };
  const prev = GLIDE[key]; GLIDE[key] = pos;
  const set = q => { g.style.transform = `translate(${q.x}px, ${q.y}px)`; g.style.width = q.w + 'px'; g.style.height = q.h + 'px'; };
  if (prev && !reduceMotion()) { g.style.transition = 'none'; set(prev); g.style.opacity = 1; void g.offsetWidth; g.style.transition = ''; }
  set(pos); g.style.opacity = 1;
}
function glideAll() {
  glide($('#side .side-scroll'), '.nav.sel', 'side');
  glide($('#list-head .list-tools .seg'), 'button.on', 'filter');
  glide($('#settings-root .settings-rail'), '.nav.sel', 'rail');
  document.querySelectorAll('#settings-root [data-glide]').forEach(c => glide(c, 'button.on', c.dataset.glide));
}
addEventListener('resize', () => requestAnimationFrame(glideAll));
function menuRowsHTML(items) {
  const radio = items.some(it => it.checked !== undefined);
  return items.map((it, i) => {
    if (it.sep) return '<div class="msep" role="separator"></div>';
    if (it.header) return `<div class="mh">${esc(it.header)}</div>`;
    return `<button class="mi ${it.danger ? 'danger' : ''}" role="${radio ? 'menuitemradio' : 'menuitem'}" ${radio ? `aria-checked="${!!it.checked}"` : ''} data-i="${i}" tabindex="-1" ${it.disabled ? 'disabled' : ''}>
      <span class="mic">${it.icon || ''}</span><span class="ml">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>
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
  MENU = { el, anchor, items, onPick, combo: !!opts.combo, noRefocus: !!opts.noRefocus };
  el.addEventListener(opts.combo ? 'mousedown' : 'click', e => {
    const b = e.target.closest('.mi'); if (!b || b.disabled) return;
    e.preventDefault();
    pickMenu(+b.dataset.i);
  });
  if (!opts.combo) (el.querySelector('.mi[aria-checked="true"]') || el.querySelector('.mi:not([disabled])'))?.focus({ preventScroll: true });
  else setActive(0);
}
function pickMenu(i) {
  const { items, onPick, anchor, el, combo, noRefocus } = MENU;
  const hadFocus = el && el.contains(document.activeElement);
  closeMenu();
  onPick?.(items[i].v, items[i]);
  if (hadFocus && !combo && !noRefocus && anchor?.isConnected && !MENU.el) anchor.focus({ preventScroll: true });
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
  const cnt = (n, always) => `<span class="count ${always ? '' : 'quiet'}">${n}</span>`;
  const isSel = f => !hasQuery() && state.folder === f && !state.acct;
  const accts = S.accounts.map(a => {
    const n = a.connected ? msgs.filter(m => m.acct === a.id && inFolder(m, 'inbox') && m.unread).length : 0;
    return `<button class="nav acct ${!hasQuery() && state.acct === a.id ? 'sel' : ''} ${a.connected ? '' : 'off'}" data-acct="${a.id}">
      ${av(a, 's32', a.color)}<span class="who"><b>${esc(a.kind)}</b><span>${esc(a.email)}</span></span>${a.connected ? cnt(n) : `<span class="count quiet">${a.reconnect ? 'Reconnect' : 'Off'}</span>`}</button>`;
  }).join('');
  const folders = FOLDERS.map(f => {
    const inbox = f.id === 'inbox';
    return `<button class="nav ${isSel(f.id) ? 'sel' : ''}" data-folder="${f.id}">${ic(f.icon)}<span class="lbl">${f.name}</span>${cnt(inbox ? unreadIn('inbox') : countIn(f.id), inbox)}</button>`;
  }).join('');
  const custom = S.customFolders.map(f => `<button class="nav ${isSel(f.id) ? 'sel' : ''}" data-folder="${f.id}">${ic('folder')}<span class="lbl">${esc(f.name)}</span>${cnt(countIn(f.id))}</button>`).join('');
  const tags = S.tags.length ? S.tags.map(t => `<button class="nav ${isSel('tag:' + t.id) ? 'sel' : ''}" data-folder="tag:${t.id}"><span class="tag-ic"><span class="tag-dot" style="background:${t.color}"></span></span><span class="lbl">${esc(t.name)}</span>${cnt(countIn('tag:' + t.id))}</button>`).join('')
    : `<div class="side-empty">No tags yet. <button data-open-settings="tags">Create one in Settings</button></div>`;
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
  glide($('#side .side-scroll'), '.nav.sel', 'side');
}

/* ---------- Render: list ---------- */
function listTitle() {
  if (hasQuery()) return 'Search';
  if (state.acct) return acctById(state.acct).kind;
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
  glide($('#list-head .list-tools .seg'), 'button.on', 'filter');
}
let listKey = '';
function rowHTML(m, q, anim, n) {
  const a = acctById(m.acct);
  const tag = m.tags.map(tagById).find(Boolean);
  const status = state.prefs.needs && m.ai.kind !== 'none' ? `<span class="ai-badge needs" title="${esc(m.ai.needs)}">${ic(m.ai.kind === 'reply' ? 'reply' : 'check')}${m.ai.kind === 'reply' ? 'Needs reply' : 'Needs action'}</span>` : '';
  const sum = state.prefs.ai && m.ai.summary ? `<span class="ai-badge hover-only only-ic" title="Has an AI summary" aria-label="Has an AI summary">${ic('spark')}</span>` : '';
  const showAcct = state.folder === 'inbox' && !state.acct || hasQuery();
  const who = m.folder === 'sent' || m.folder === 'drafts' ? 'To: ' + m.to.map(t => t.name).join(', ') : m.from.name;
  return `<div class="row ${m.unread ? 'unread' : ''} ${state.sel === m.id ? 'sel' : ''} ${anim ? 'enter' : ''}"${anim ? ` style="animation-delay:${Math.min(n, 8) * 16}ms"` : ''} data-id="${m.id}" role="button" tabindex="0" aria-label="${esc(m.from.name)}: ${esc(m.subject)}${m.unread ? ', unread' : ''}">
    ${m.unread ? '<i class="udot"></i>' : ''}
    ${av(m.from, '', showAcct ? a.color : '')}
    <div class="row-main">
      <div class="row-l1"><span class="from">${hl(who, q)}</span>${m.thread.length ? `<span class="tcount" title="${m.thread.length + 1} messages">${m.thread.length + 1}</span>` : ''}</div>
      <div class="subj fit" data-q="${esc(q)}">${m.folder === 'drafts' ? 'Draft · ' : ''}${esc(m.subject)}</div>
      <div class="prev fit" data-q="${esc(q)}">${esc(snippetAround(preview(m), q))}</div>
      <div class="meta">${status}${tag ? `<span class="tagchip" style="--c:${tag.color}"><i></i>${esc(tag.name)}</span>` : ''}${sum}</div>
    </div>
    <div class="row-side">
      <span class="time">${rel(m.date)}</span>
      <span class="row-icons">${m.attachments.length ? `<span class="ico" title="Has attachments">${ic('clip', 'xs')}</span>` : ''}<button class="ico star ${m.starred ? 'on' : ''}" data-star="${m.id}" aria-label="${m.starred ? 'Unstar' : 'Star'}" aria-pressed="${m.starred}">${ic('star', 'xs' + (m.starred ? ' filled' : ''))}</button></span>
    </div></div>`;
}
function renderList() {
  const body = $('#list-body');
  body.className = ['list-body', state.prefs.density === 'compact' ? 'compact' : '', 'lines-' + state.prefs.lines].join(' ');
  const items = visible();
  const sub = $('#list-sub');
  if (sub) sub.textContent = hasQuery() ? `${items.length} ${items.length === 1 ? 'result' : 'results'} across all accounts` : (n => n ? `${n} unread` : `${items.length} ${items.length === 1 ? 'message' : 'messages'}`)(items.filter(m => m.unread).length);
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
    html += rowHTML(m, q, anim, n++);
  }
  body.innerHTML = html;
  fitAll(body);
  body.scrollTop = keepTop;
}
function emptyState() {
  if (hasQuery()) return `<div class="empty"><div><div class="ill">${ic('search')}</div><h3>No results</h3><p>Try another word or fewer filters.</p><button class="btn" data-clear-search>Clear search</button></div></div>`;
  if (state.filter !== 'all') return `<div class="empty"><div><div class="ill">${ic(state.filter === 'unread' ? 'mail' : 'star')}</div><h3>No ${state.filter} mail here</h3><button class="btn" data-filter="all">Show all</button></div></div>`;
  const map = {
    inbox: ['inbox', 'Inbox zero', 'You’re all caught up.'],
    spam: ['spam', 'No spam', ''],
    trash: ['trash', 'Trash is empty', ''],
    starred: ['star', 'Nothing starred', ''],
  };
  const [i, h, p] = map[state.folder] || ['folder', 'Nothing here yet', ''];
  return `<div class="empty"><div><div class="ill">${ic(i)}</div><h3>${h}</h3>${p ? `<p>${p}</p>` : ''}</div></div>`;
}

/* ---------- Render: reading pane ---------- */
function readHTML() {
  const m = msgs.find(x => x.id === state.sel);
  if (state.loading) return `<div class="read-scroll"><div class="read-inner"><div style="display:flex;gap:14px"><div class="sk" style="width:44px;height:44px;border-radius:50%"></div><div style="flex:1"><div class="sk sk-line" style="width:40%"></div><div class="sk sk-line" style="width:60%"></div></div></div><div class="sk" style="height:28px;width:70%;margin:26px 0 18px"></div><div class="sk" style="height:96px;border-radius:14px;margin-bottom:22px"></div>${'<div class="sk sk-line" style="width:92%"></div>'.repeat(5)}</div></div>`;
  if (!m) return `<div class="empty" style="height:100%"><div><div class="ill">${ic('mail')}</div><h3>No message selected</h3></div></div>`;
  const a = acctById(m.acct);
  const tags = m.tags.map(tagById).filter(Boolean).map(t => `<span class="tagchip" style="--c:${t.color}"><i></i>${esc(t.name)}</span>`).join('');
  let ai = '';
  if (state.prefs.ai && m.ai.summary) {
    const st = state.summarized[m.id];
    if (m.long && !st) {
      ai = `<div class="summarize-row"><span>Long email</span><button class="btn" data-summarize="${m.id}">${ic('spark', 'sm')}Summarize</button></div>`;
    } else if (st === 'loading') {
      ai = `<div class="ai-card"><div class="ai-top"><span class="ai-spark">${ic('spark')}</span><span class="t">Summarizing…</span></div><div class="ai-loading"><div class="sk sk-line" style="width:92%"></div><div class="sk sk-line" style="width:78%"></div><div class="sk sk-line" style="width:40%"></div></div></div>`;
    } else {
      ai = `<div class="ai-card ${state.aiClosed ? 'closed' : ''}">
        <button class="ai-top" data-toggle-ai aria-expanded="${!state.aiClosed}"><span class="ai-spark">${ic('spark')}</span><span class="t">AI summary</span>${ic('down', 'sm chev')}</button>
        <div class="ai-body"><div><div class="ai-sum">${esc(m.ai.summary)}</div>
          ${state.prefs.needs ? `<div class="ai-needs"><span class="needs-pill ${m.ai.kind === 'none' ? 'none' : ''}">${ic(m.ai.kind === 'reply' ? 'reply' : 'check', 'xs')}${esc(m.ai.needs)}</span></div>` : ''}
        </div></div></div>`;
    }
  }
  const old = [...m.thread].sort((x, y) => x.date - y.date).map((t, i) => {
    const k = m.id + ':' + i, open = state.openOld[k];
    return `<div class="old ${open ? 'open' : ''}"><button class="old-h" data-old="${k}" aria-expanded="${!!open}">${av(t.from, 's44')}<span class="n">${esc(t.from.name)}</span><span class="s fit">${esc(plain(t.body))}</span><span class="d">${rel(t.date)}</span></button><div class="old-body"><div><div class="body">${t.body}</div></div></div></div>`;
  }).join('');
  const atts = m.attachments.map(f => {
    const ext = f.name.split('.').pop().toUpperCase().slice(0, 4);
    return `<button class="att" data-dl="${esc(f.name)}" title="Download ${esc(f.name)}"><span class="ft">${esc(ext)}</span><span class="att-t"><span class="nm">${esc(f.name)}</span><span class="sz">${esc(f.size)}</span></span><span class="dl">${ic('download', 'sm')}</span></button>`;
  }).join('');
  return `<div class="read-scroll"><article class="read-inner">
    <div class="read-head">${av(m.from, 's44')}
      <div class="who"><div class="name">${esc(m.from.name)}</div><div class="addr">${esc(m.from.email)}</div></div>
      <div class="when">${full(m.date)}</div>
      <div class="read-actions">
        <button class="icon-btn filled star ${m.starred ? 'on' : ''}" data-star="${m.id}" title="${m.starred ? 'Unstar' : 'Star'}" aria-label="${m.starred ? 'Unstar' : 'Star'}" aria-pressed="${m.starred}">${ic('star', m.starred ? 'filled' : '')}</button>
        <button class="icon-btn filled" data-more aria-label="More actions" title="More actions" aria-haspopup="menu" aria-expanded="false">${ic('more')}</button>
      </div></div>
    <h2 class="read-subject">${esc(m.subject)}</h2>
    <div class="read-meta"><span class="acct-chip"><span class="dot" style="background:${a.color}"></span>${esc(a.email)}</span>${m.to.length === 1 && m.to[0].email === a.email ? '' : `<span class="to">To ${esc(m.to.map(t => t.name).join(', '))}</span>`}${tags}</div>
    ${ai}
    ${old ? `<div class="thread-old">${old}</div>` : ''}
    <div class="body">${m.body}</div>
    ${atts ? `<div class="atts">${atts}</div>` : ''}
  </article></div>
  <div class="bar">
    <button class="btn" data-act="reply">${ic('reply', 'sm')}Reply</button>
    <button class="btn" data-act="archive">${ic('archive', 'sm')}Archive</button>
    <button class="btn icon-only" data-more aria-label="More actions" title="More actions" aria-haspopup="menu" aria-expanded="false">${ic('more', 'sm')}</button>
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
  el.classList.remove('flash-delete', 'flash-archive');
  el.innerHTML = readHTML();
  el.dataset.key = key;
  fitAll(el);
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
  requestAnimationFrame(() => glide($('#side .side-scroll'), '.nav.sel', 'side'));
  $('#app').dataset.pane = state.pane;
  $('#top-title').textContent = state.pane === 'list' ? listTitle() : state.pane === 'mailboxes' ? 'Mailboxes' : '';
  $('#back-lbl').textContent = state.pane === 'reading' ? listTitle() : 'Mailboxes';
}
function render() { renderTop(); renderSide(); renderListHead(); renderList(); renderRead(); }
const renderMain = () => { renderTop(); renderSide(); renderList(); renderRead(); };

/* ---------- Toasts (always above the action bar) ---------- */
function toast(text, undo, kind = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind; t.setAttribute('role', 'status');
  t.innerHTML = `${kind === 'danger' ? ic('trash', 'sm') : ''}<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 200); };
  if (undo) t.querySelector('button').onclick = () => { undo(); kill(); };
  const wrap = $('#toasts');
  while (wrap.children.length > 1) wrap.firstElementChild.remove();
  wrap.append(t);
  setTimeout(kill, undo ? 5000 : 3200);
}

/* ---------- List-changing animations ---------- */
const wait = ms => new Promise(r => setTimeout(r, reduceMotion() ? 0 : ms));
async function animateRowOut(id, kind) {
  const row = document.querySelector(`#list-body .row[data-id="${id}"]`);
  const pane = $('#read');
  const reading = state.sel === id && pane.offsetParent;
  if (reading) pane.classList.add(kind === 'delete' ? 'flash-delete' : 'flash-archive');
  if (row && row.offsetParent) {
    row.style.height = row.offsetHeight + 'px';
    row.classList.add(kind === 'delete' ? 'out-delete' : 'out-archive');
    await wait(230);
    row.classList.add('collapse');
    await wait(190);
  } else if (reading) await wait(230);
}
function popStar(id) {
  document.querySelectorAll(`[data-star="${id}"]`).forEach(b => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
}

/* ---------- Actions ---------- */
const isNarrow = () => matchMedia('(max-width: 860px)').matches;
function select(id) {
  const m = msgs.find(x => x.id === id);
  if (!m) return;
  if (m.folder === 'drafts') { openCompose({ draft: m }); return; }
  const changed = state.sel !== id;
  if (state.compose && isDocked()) { if (saveT) saveDraft(); const had = state.compose.draftId; closeCompose(() => { if (had) toast('Draft saved'); }); }   // reading a message puts the draft away
  state.sel = id; if (m.unread) H().onRead?.(m); m.unread = false; H().onOpen?.(m);
  if (isNarrow()) setPane('reading');
  renderTop(); renderSide(); renderList(); renderRead(changed && !isNarrow());
  if (changed) $('#read .read-scroll')?.scrollTo(0, 0);
}
function goFolder(f, acct = null) {
  state.folder = f; state.acct = acct; state.q = ''; state.sf = EMPTY_SF();
  state.showSearchFilters = false; state.filter = 'all';
  if (isNarrow()) setPane('list');
  const first = visible()[0];
  state.sel = !isNarrow() && first ? first.id : null;
  H().onFolder?.(f, acct);
  state.animRows = true; render();   // mail is local: no skeleton flash between folders, rows just fade in
}
function moreItems(m) {
  const inTrash = m.folder === 'trash';
  return [
    { v: 'replyAll', label: 'Reply all', icon: ic('replyAll') },
    { v: 'forward', label: 'Forward', icon: ic('forward') },
    { sep: true },
    { v: 'unread', label: 'Mark as unread', icon: ic('mail') },
    { v: 'move', label: 'Move to…', icon: ic('move') },
    { sep: true },
    ...(inTrash && H().isReal?.(m) ? [{ v: 'untrash', label: 'Restore to Inbox', icon: ic('inbox') }] : [{ v: 'delete', label: inTrash ? 'Delete forever' : 'Delete', icon: ic('trash'), danger: true }]),
  ];
}
let busy = false;
async function act(kind, btn) {
  const m = msgs.find(x => x.id === state.sel);
  if (!m || busy) return;
  const list = visible(), idx = list.findIndex(x => x.id === m.id);
  const nextSel = () => { const l = visible(); state.sel = isNarrow() ? null : (l[Math.min(idx, l.length - 1)]?.id || null); if (isNarrow()) setPane('list'); };
  const refresh = () => { renderTop(); renderSide(); renderList(); renderRead(true); };
  const moveTo = async (to, label, anim) => {
    busy = true;
    await animateRowOut(m.id, anim);
    const from = m.folder; m.folder = to; H().onMove?.(m, to, from); nextSel(); refresh(); busy = false;
    toast(label, () => { m.folder = from; H().onMove?.(m, from, to); state.sel = m.id; if (isNarrow()) setPane('reading'); renderMain(); }, anim === 'delete' ? 'danger' : '');
  };
  if (kind === 'reply' || kind === 'replyAll' || kind === 'forward') return openCompose({ mode: kind, msg: m });
  if (kind === 'archive') return moveTo('archive', 'Archived', 'archive');
  if (kind === 'delete') {
    if (m.folder === 'trash') {
      if (H().isReal?.(m)) return toast('Letter only moves mail to Trash; it empties itself after 30 days.');
      busy = true; await animateRowOut(m.id, 'delete');
      msgs.splice(msgs.indexOf(m), 1); nextSel(); refresh(); busy = false;
      return toast('Deleted forever', null, 'danger');
    }
    return moveTo('trash', 'Moved to Trash', 'delete');
  }
  if (kind === 'untrash') return moveTo('inbox', 'Restored to Inbox', 'archive');
  if (kind === 'unread') { m.unread = true; H().onUnread?.(m); state.sel = isNarrow() ? null : m.id; if (isNarrow()) setPane('list'); renderMain(); return toast('Marked as unread'); }
  if (kind === 'more') return openMenu(btn, moreItems(m), v => act(v, btn), { label: 'More actions' });
  if (kind === 'move') {
    const safe = [['inbox', 'Inbox', 'inbox'], ['archive', 'Archive', 'archive']].filter(([id]) => id !== m.folder);
    const custom = S.customFolders.filter(f => f.id !== m.folder);
    const items = [{ header: 'Move to' }, ...safe.map(([v, label, i]) => ({ v, label, icon: ic(i) }))];
    if (custom.length) items.push({ sep: true }, ...custom.map(f => ({ v: f.id, label: f.name, icon: ic('folder') })));
    if (m.folder !== 'spam') items.push({ sep: true }, { v: 'spam', label: 'Spam', icon: ic('spam'), danger: true });
    setTimeout(() => openMenu(btn, items, v => moveTo(v, 'Moved to ' + folderName(v), v === 'spam' ? 'delete' : 'archive'), { label: 'Move to folder' }), 0);
  }
}

/* ---------- Dropdowns (all open the shared menu) ---------- */
const SYNC_OPTS = { sync: [['1', 'Every minute'], ['5', 'Every 5 minutes'], ['15', 'Every 15 minutes'], ['60', 'Every hour']], days: [['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'Last year'], ['all', 'All mail']] };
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
    const items = S.accounts.filter(x => x.connected).map(x => ({ v: x.id, label: x.kind, sub: x.email, icon: av(x, 's24'), checked: state.compose.acct === x.id }));
    openMenu(btn, items, v => { state.compose.acct = v; const x = acctById(v); btn.querySelector('span').textContent = `${x.name} · ${x.email}`; autosave(); }, { label: 'Send from' });
  }
  if (kind === 'sync') {
    const acc = acctById(a);
    const items = SYNC_OPTS[b].map(([v, label]) => ({ v, label, icon: ic(b === 'sync' ? 'clock' : 'cal'), checked: acc[b] === v }));
    openMenu(btn, items, v => { acc[b] = v; renderSettings(); }, { label: 'Sync' });
  }
  if (kind === 'tag') {
    const tg = tagById(a);
    openMenu(btn, [{ v: 'edit', label: 'Edit tag', icon: ic('edit') }, { sep: true }, { v: 'delete', label: 'Delete tag', icon: ic('trash'), danger: true }], v => {
      if (v === 'edit') { state.settings.editTag = tg.id; state.settings.tagDraft = { name: tg.name, color: tg.color }; renderSettings(); $('#tag-name')?.focus(); }
      else deleteTag(tg.id);
    }, { label: 'Tag actions' });
  }
}

/* ---------- Overlays (compose sheet, settings dialog) ---------- */
function showOverlay(root, paint) {
  document.querySelectorAll('#toasts .toast').forEach(t => { t.classList.add('out'); setTimeout(() => t.remove(), 200); });   // list toasts don't follow you into a dialog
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

/* ---------- Rich text editor (Compose and Signature share it) ---------- */
const SIZES = [['2', 'Small'], ['3', 'Normal'], ['5', 'Large'], ['6', 'Heading']];
let RTE_RANGE = null;
const editorHTML = (id, html, label, ph, cls = '') => `<div class="rte ${cls}">
  <div class="rte-bar" role="toolbar" aria-label="Formatting" data-for="${id}">
    <button class="rte-b" data-fmt="bold" aria-label="Bold" title="Bold" aria-pressed="false">${ic('bold', 'sm')}</button>
    <button class="rte-b" data-fmt="italic" aria-label="Italic" title="Italic" aria-pressed="false">${ic('italic', 'sm')}</button>
    <button class="rte-b" data-fmt="underline" aria-label="Underline" title="Underline" aria-pressed="false">${ic('underline', 'sm')}</button>
    <i class="rte-sep"></i>
    <button class="rte-b wide dd" data-fmt="size" aria-label="Text size" title="Text size" aria-haspopup="menu" aria-expanded="false">${ic('textSize', 'sm')}${ic('down', 'xs chev')}</button>
    <i class="rte-sep"></i>
    <button class="rte-b" data-fmt="insertUnorderedList" aria-label="Bulleted list" title="Bulleted list" aria-pressed="false">${ic('ul', 'sm')}</button>
    <button class="rte-b" data-fmt="insertOrderedList" aria-label="Numbered list" title="Numbered list" aria-pressed="false">${ic('ol', 'sm')}</button>
    <button class="rte-b" data-fmt="quote" aria-label="Quote" title="Quote">${ic('quote', 'sm')}</button>
    <button class="rte-b" data-fmt="link" aria-label="Add link" title="Add link" aria-haspopup="dialog">${ic('link', 'sm')}</button>
    <i class="rte-sep"></i>
    <button class="rte-b" data-fmt="clear" aria-label="Clear formatting" title="Clear formatting">${ic('clear', 'sm')}</button>
  </div>
  <div class="rte-area" id="${id}" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${esc(label)}" data-ph="${esc(ph)}" spellcheck="true">${html}</div>
</div>`;
const inEditor = n => n && (n.nodeType === 1 ? n : n.parentElement)?.closest('.rte-area');
document.addEventListener('selectionchange', () => {
  const sel = getSelection(); if (!sel.rangeCount) return;
  const area = inEditor(sel.anchorNode); if (!area) return;
  RTE_RANGE = { area, range: sel.getRangeAt(0).cloneRange() };
  const bar = area.parentElement.querySelector('.rte-bar');
  bar.querySelectorAll('[aria-pressed]').forEach(b => { let on = false; try { on = document.queryCommandState(b.dataset.fmt); } catch {} b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
});
function restoreRange(area) {
  const sel = getSelection();
  if (document.activeElement === area && sel.rangeCount && area.contains(sel.anchorNode)) return;   // already there: keep Chrome's pending bold/italic
  area.focus({ preventScroll: true });
  if (RTE_RANGE?.area === area) { sel.removeAllRanges(); sel.addRange(RTE_RANGE.range); }
}
function editorChanged(area) { area.dispatchEvent(new Event('input', { bubbles: true })); }
function runFormat(btn) {
  const area = $('#' + btn.closest('.rte-bar').dataset.for); if (!area) return;
  const f = btn.dataset.fmt;
  if (f === 'size') {
    const cur = (() => { try { return String(document.queryCommandValue('fontSize') || '3'); } catch { return '3'; } })();
    openMenu(btn, SIZES.map(([v, l]) => ({ v, label: l, checked: v === cur })), v => { restoreRange(area); document.execCommand('fontSize', false, v); editorChanged(area); }, { label: 'Text size', minWidth: 180, noRefocus: true });
    return;
  }
  if (f === 'link') return openLinkPop(btn, area);
  restoreRange(area);
  if (f === 'quote') { let inQ = false; try { inQ = /blockquote/i.test(document.queryCommandValue('formatBlock')); } catch {} document.execCommand('formatBlock', false, inQ ? 'div' : 'blockquote'); }
  else if (f === 'clear') { document.execCommand('removeFormat'); document.execCommand('unlink'); }
  else document.execCommand(f);
  editorChanged(area);
  document.dispatchEvent(new Event('selectionchange'));
}
function openLinkPop(btn, area) {
  closeMenu(true); $('#link-pop')?.remove();
  const sel = RTE_RANGE?.area === area ? RTE_RANGE.range : null;
  const pop = document.createElement('div');
  pop.className = 'menu link-pop'; pop.id = 'link-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Add link');
  pop.innerHTML = `<input class="inp" type="url" placeholder="https://" aria-label="Link address"><button class="btn sm primary">Add</button>`;
  document.body.append(pop);
  placeMenu(pop, btn.getBoundingClientRect());
  requestAnimationFrame(() => pop.classList.add('in'));
  const input = pop.querySelector('input'); input.focus();
  const close = () => { pop.classList.add('out'); setTimeout(() => pop.remove(), 140); document.removeEventListener('pointerdown', outside, true); };
  const outside = e => { if (!pop.contains(e.target)) close(); };
  document.addEventListener('pointerdown', outside, true);
  const apply = () => {
    let url = input.value.trim(); if (!url) return close();
    if (!/^(https?:|mailto:)/i.test(url)) url = (url.includes('@') && !url.includes('/') ? 'mailto:' : 'https://') + url;
    restoreRange(area);
    if (!sel || sel.collapsed) document.execCommand('insertHTML', false, `<a href="${esc(url)}">${esc(url.replace(/^mailto:/, ''))}</a>&nbsp;`);
    else document.execCommand('createLink', false, url);
    editorChanged(area); close();
  };
  pop.querySelector('button').onclick = apply;
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); restoreRange(area); } });
}
// Toolbar buttons never take focus away from the text, so the selection stays put.
document.addEventListener('mousedown', e => { if (e.target.closest('.rte-b')) e.preventDefault(); });
// Paste as clean text, so mail never picks up stray fonts and colors.
document.addEventListener('paste', e => {
  const area = inEditor(e.target); if (!area) return;
  e.preventDefault();
  const text = e.clipboardData.getData('text/plain');
  document.execCommand('insertHTML', false, esc(text).replace(/\n/g, '<br>'));
});
const txt2html = t => esc(t).replace(/\n/g, '<br>');
const isBlank = html => !plain(html || '').trim();

/* ---------- Compose ----------
   Wide screens: Compose opens in the reading pane, where mail is read, and rises into place.
   Phones: it stays a full-screen sheet. */
const isDocked = () => !isNarrow();
function dockCompose() {
  const root = $('#compose-root');
  root.classList.toggle('docked', isDocked());
  if (!isDocked()) return;
  const r = $('#read').getBoundingClientRect();
  Object.entries({ '--dl': r.left, '--dt': r.top, '--dw': r.width, '--dh': r.height }).forEach(([k, v]) => root.style.setProperty(k, v + 'px'));
}
addEventListener('resize', () => { if (state.compose) { dockCompose(); const sh = $('#compose-root .sheet'); if (sh) sh.setAttribute('aria-modal', String(!isDocked())); } });
let saveT;
function openCompose({ mode, msg, draft } = {}) {
  const sig = isBlank(state.prefs.signature) ? '' : `<div><br></div><div class="sig">${state.prefs.signature}</div>`;
  let c = { to: [], cc: [], bcc: [], showCc: false, subject: '', body: sig, acct: state.acct || S.accounts[0]?.id, atts: [], saved: '', draftId: null };
  if (!acctById(c.acct)?.connected) c.acct = (S.accounts.find(a => a.connected) || S.accounts[0])?.id;
  if (msg) {
    c.acct = msg.acct;
    const reSubj = msg.subject.replace(/^(re|fwd):\s*/i, '');
    if (mode === 'forward') { c.subject = 'Fwd: ' + reSubj; c.body = `${sig}<div><br></div><blockquote>Forwarded message<br>From: ${esc(msg.from.name)} &lt;${esc(msg.from.email)}&gt;<br>Subject: ${esc(msg.subject)}<br><br>${txt2html(plain(msg.body))}</blockquote>`; c.atts = msg.attachments.map(a => ({ ...a })); }
    else {
      c.subject = 'Re: ' + reSubj; c.to = [{ ...msg.from }];
      if (mode === 'replyAll') c.cc = msg.to.filter(t => !S.accounts.some(a => a.email === t.email)).map(t => ({ ...t }));
      if (c.cc.length) c.showCc = true;
      c.body = `${sig}<div><br></div><blockquote>On ${esc(full(msg.date))}, ${esc(msg.from.name)} wrote:<br>${txt2html(plain(msg.body).slice(0, 400))}</blockquote>`;
    }
  }
  if (draft) { c = { ...c, to: draft.to.map(t => ({ ...t })), subject: draft.subject, body: draft.body, acct: draft.acct, draftId: draft.id, saved: 'Saved' }; }
  state.compose = c;
  closeMenu(true);
  dockCompose();
  showOverlay($('#compose-root'), renderCompose);
  setTimeout(() => { if (c.to.length) caretStart($('#c-body')); else $('#c-to-input')?.focus({ preventScroll: true }); }, 60);
}
function caretStart(el) {
  if (!el) return; el.focus({ preventScroll: true });
  const r = document.createRange(); r.setStart(el, 0); r.collapse(true); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
}
function caretEnd(el) {
  if (!el) return; el.focus({ preventScroll: true });
  const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
}
function closeCompose(after) {
  if (!state.compose || state.compose.closing) return;
  if (saveT) saveDraft();   // never lose what was typed in the last moment
  state.compose.closing = true;
  hideOverlay($('#compose-root'), () => { state.compose = null; renderCompose(); after?.(); });
}
function autosave() {
  const c = state.compose; if (!c) return;
  c.saved = 'Saving…'; updateSaved();
  clearTimeout(saveT);
  saveT = setTimeout(saveDraft, 700);
}
function saveDraft() {
  clearTimeout(saveT); saveT = null;
  const c = state.compose; if (!c) return;
  let d = msgs.find(m => m.id === c.draftId);
  if (!d) {
    d = { id: 'd' + Date.now(), acct: c.acct, folder: 'drafts', unread: false, starred: false, tags: [], attachments: [], thread: [], from: { ...S.me }, ai: { summary: 'An unsent draft.', needs: 'Action: finish and send the draft', kind: 'action' } };
    msgs.push(d); c.draftId = d.id;
  }
  Object.assign(d, { acct: c.acct, to: c.to.length ? c.to : [{ name: '(no recipient)', email: '' }], subject: c.subject || '(no subject)', body: c.body, date: new Date(), attachments: c.atts });
  c.saved = 'Saved'; updateSaved(); renderSide(); H().onDraft?.(d, c);
  if (state.folder === 'drafts') renderList();
}
function updateSaved() { const s = $('#c-saved'); if (s && state.compose) s.innerHTML = state.compose.saved === 'Saved' ? `${ic('check', 'xs')}Saved` : esc(state.compose.saved); }
function chipsHTML(list, field) { return list.map((r, i) => `<span class="rchip">${av(r, 's24')}<span class="t">${esc(r.name || r.email)}</span><button data-rm="${field}:${i}" aria-label="Remove ${esc(r.name || r.email)}">${ic('x', 'xs')}</button></span>`).join(''); }
function composeHTML(c) {
  const from = acctById(c.acct);
  const rf = (field, label) => `<div class="field"><label for="c-${field}-input">${label}</label><div class="to-wrap" data-field="${field}">${chipsHTML(c[field], field)}<input id="c-${field}-input" data-rinput="${field}" autocomplete="off" role="combobox" aria-autocomplete="list" placeholder="${c[field].length ? '' : 'Name or email'}"></div>${field === 'to' ? `<button class="cc-toggle" data-cc aria-expanded="${c.showCc}">${c.showCc ? 'Hide Cc/Bcc' : 'Cc/Bcc'}</button>` : ''}</div>`;
  return `<div class="scrim" data-close-compose></div>
  <div class="sheet" role="dialog" aria-modal="${!isDocked()}" aria-label="New message">
    <div class="sheet-h"><h2>${c.subject ? esc(c.subject) : 'New message'}</h2><span class="saved" id="c-saved"></span><button class="icon-btn filled" data-close-compose aria-label="Close">${ic('x')}</button></div>
    <div class="field"><label>From</label><button class="dd dd-field" data-dd="from" aria-haspopup="menu" aria-expanded="false"><span><span class="from-name">${esc(from.name)} · </span>${esc(from.email)}</span>${ic('down', 'chev')}</button></div>
    ${rf('to', 'To')}${c.showCc ? rf('cc', 'Cc') + rf('bcc', 'Bcc') : ''}
    <div class="field"><label for="c-subj">Subject</label><input id="c-subj" value="${esc(c.subject)}" placeholder="What’s this about?"></div>
    ${editorHTML('c-body', c.body, 'Message', 'Write your message…', 'compose-rte')}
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
const fmtSize = b => b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
function addRecipient(field, text) {
  const c = state.compose; text = text.trim().replace(/,$/, '');
  if (!text) return;
  const known = S.contacts.find(p => p.email.toLowerCase() === text.toLowerCase() || p.name.toLowerCase() === text.toLowerCase());
  c[field].push(known ? { ...known } : { name: text, email: text });
  closeMenu(true);
  rerenderCompose(field); autosave();
}
function rerenderCompose(focusField) {
  const body = $('#c-body')?.innerHTML, subj = $('#c-subj')?.value;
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
  openMenu(input, hits.map(p => ({ v: p.email, label: p.name, sub: p.email, icon: av(p, 's24') })), email => addRecipient(field, email), { combo: true, rectEl: input.closest('.to-wrap'), label: 'Suggestions' });
}

/* ---------- Settings (modeled on Daylight's Settings dialog) ---------- */
const SET_NAV_BASE = [['profile', 'Profile', 'user'], ['accounts', 'Accounts', 'at'], ['appearance', 'Appearance', 'contrast'], ['notifications', 'Notifications', 'bell'], ['tags', 'Tags', 'tag'], ['ai', 'AI', 'spark'], ['about', 'About', 'info']];
const navList = () => H().isOwner?.() ? [...SET_NAV_BASE.slice(0, -1), ['admin', 'Admin', 'lock'], SET_NAV_BASE.at(-1)] : SET_NAV_BASE;
const TAG_COLORS = ['#6B9AF0', '#4DBDB3', '#E0AE57', '#E57FA6', '#A58BEF', '#8DBA78', '#EC7067', '#A3A3A3'];
const tog = (key, on, label) => `<button class="tog ${on ? 'on' : ''}" data-tog="${key}" role="switch" aria-checked="${on}" aria-label="${esc(label)}"></button>`;
const mail = e => esc(e).replace('@', '@<wbr>');   // lets long addresses break after the @, never mid-word
const k = (label, sub) => `<span class="k"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</span>`;
const row = (label, sub, ctl, lead = '') => `<div class="set-row">${lead}${k(label, sub)}${ctl}</div>`;
const group = (title, rows) => `<section class="set-group">${title ? `<div class="set-group-title">${title}</div>` : ''}${rows}</section>`;
const optRows = (key, opts, cur) => opts.map(([v, l, sub]) => `<button class="set-row opt" role="radio" aria-checked="${String(cur) === String(v)}" data-pref="${key}" data-val="${v}">${k(l, sub)}<span class="ck">${String(cur) === String(v) ? ic('check') : ''}</span></button>`).join('');
const ddPill = (dd, label) => `<button class="dd dd-pill" data-dd="${dd}" aria-haspopup="menu" aria-expanded="false">${esc(label)}${ic('down', 'chev')}</button>`;
const segCtl = (key, opts, cur) => `<div class="seg set-seg" role="radiogroup" aria-label="${key}" data-glide="seg:${key}">${opts.map(([v, l]) => `<button role="radio" aria-checked="${String(cur) === String(v)}" class="${String(cur) === String(v) ? 'on' : ''}" data-pref="${key}" data-val="${v}">${l}</button>`).join('')}</div>`;
const themeCard = (v, l, on) => `<button class="theme-card ${on ? 'sel' : ''}" role="radio" aria-checked="${on}" data-pref="theme" data-val="${v}">
  <span class="tc-preview tc-${v}"><span class="tc-side"><i class="tc-dot"></i><i class="tc-line w70"></i><i class="tc-line w55"></i><i class="tc-line w40"></i></span><span class="tc-main"><i class="tc-line strong w55"></i><i class="tc-line w85"></i><i class="tc-line w70"></i><i class="tc-pill"></i></span></span>
  <span class="tc-label">${l}${on ? `<span class="tc-check">${ic('check', 'xs')}</span>` : v === 'light' ? '<span class="tc-soon">Soon</span>' : ''}</span></button>`;
function settingsBody() {
  const st = state.settings, sec = st.sec, p = state.prefs, d = st.draft;
  const custom = H().settings?.(sec); if (custom != null) return custom;
  if (sec === 'profile') return `
    ${group('', `<div class="identity">${av({ name: d.name || S.me.name }, 's40')}<div class="k"><b id="id-name">${esc(d.name || S.me.name)}</b><span>${esc(S.me.email)}</span></div><button class="btn sm" data-soon="photo">Change photo</button></div>`)}
    ${group('Details', row('Name', '', `<input class="inp inline" id="pf-name" value="${esc(d.name)}" aria-label="Name" autocomplete="name">`) + row('Email', '', `<span class="locked">${ic('lock', 'xs')}<span>${esc(S.me.email)}</span></span>`))}
    ${group('Signature', `<div class="set-row stack">${editorHTML('pf-sig', d.signature, 'Signature', 'Your name, title or a short sign-off', 'sig-rte')}</div>`)}`;
  if (sec === 'accounts') return `${H().accountsTop?.() || ''}
    ${group('Connected accounts', S.accounts.map(a => row(esc(a.kind), mail(a.email), `<button class="btn sm ${a.connected ? 'danger' : 'primary'}" data-conn="${a.id}">${a.connected ? 'Disconnect' : 'Reconnect'}</button>`, av(a, 's40', a.color))).join(''))}
    ${S.accounts.filter(a => a.connected).map(a => group(`Sync · ${esc(a.kind)}`, row('Check for mail', '', ddPill(`sync:${a.id}:sync`, SYNC_OPTS.sync.find(o => o[0] === a.sync)[1])) + row('Keep mail for', '', ddPill(`sync:${a.id}:days`, SYNC_OPTS.days.find(o => o[0] === a.days)[1])))).join('')}
    ${group('Add an account', [['G', 'Gmail'], ['P', 'Proton Mail'], ['@', 'Other (IMAP)']].map(([l, n]) => row(n, '', `<button class="btn sm" data-soon="${n}">Connect</button>`, `<span class="provider">${l}</span>`)).join(''))}`;
  if (sec === 'appearance') return `
    ${group('Theme', `<div class="theme-cards" role="radiogroup" aria-label="Theme">${themeCard('dark', 'Dark', true)}${themeCard('light', 'Light', false)}</div>`)}
    ${group('List', row('Density', '', segCtl('density', [['comfortable', 'Comfortable'], ['compact', 'Compact']], p.density)) + row('Preview lines', '', segCtl('lines', [[0, 'None'], [1, 'One'], [2, 'Two']], p.lines)))}`;
  if (sec === 'notifications') return `
    ${group('General', row('New mail alerts', '', tog('notify', p.notify, 'New mail alerts')) + row('Sound', '', tog('sound', p.sound, 'Sound')))}
    ${group('Per account', S.accounts.map(a => row(esc(a.kind), mail(a.email), tog('acct:' + a.id, p.notifyAcct[a.id] && p.notify, 'Alerts for ' + a.email), av(a, 's40', a.color))).join(''))}`;
  if (sec === 'tags') {
    const ed = st.editTag, td = st.tagDraft;
    const rows = S.tags.length ? S.tags.map(t => ed === t.id
      ? `<div class="set-row stack editing"><div class="edit-line"><span class="tag-ic"><span class="tag-dot" style="background:${td.color}"></span></span><input class="inp" id="tag-name" value="${esc(td.name)}" aria-label="Tag name"></div><div class="edit-line between"><div class="swatches">${TAG_COLORS.map(c => `<button class="sw ${td.color === c ? 'on' : ''}" style="--c:${c}" data-tag-color="${c}" aria-label="Color" aria-pressed="${td.color === c}"><i></i></button>`).join('')}</div><span class="btns"><button class="btn sm ghost" data-tag-cancel>Cancel</button><button class="btn sm primary" data-tag-save="${t.id}">Save</button></span></div></div>`
      : row(esc(t.name), '', `<button class="icon-btn filled sm-ic" data-dd="tag:${t.id}" aria-label="Actions for ${esc(t.name)}" aria-haspopup="menu" aria-expanded="false">${ic('more', 'sm')}</button>`, `<span class="tag-ic"><span class="tag-dot" style="background:${t.color}"></span></span>`)).join('')
      : `<div class="empty" style="padding:28px 0"><div><div class="ill">${ic('tag')}</div><h3>No tags yet</h3></div></div>`;
    return `${group('Your tags', rows)}
    ${group('New tag', `<div class="set-row"><input class="inp" id="new-tag" placeholder="Tag name" aria-label="New tag name" style="flex:1"><button class="btn sm primary" data-tag-add>${ic('plus', 'sm')}Add tag</button></div>`)}`;
  }
  if (sec === 'ai') return `${group('', row('Summaries', '', tog('ai', p.ai, 'Email summaries')) + row('Reply and action badges', '', tog('needs', p.needs, 'What it needs')))}`;
  if (sec === 'about') return `
    ${group('Letter', row('Version', '', '<span class="v">0.1.0</span>') + row('Signed in as', '', `<span class="v">${mail(S.me.email)}</span>`) + row('Connected accounts', '', `<span class="v">${S.accounts.filter(a => a.connected).length}</span>`))}`;
  return '';
}
const profileDirty = () => { const st = state.settings; return st && (st.draft.name !== S.me.name || st.draft.signature !== state.prefs.signature); };
function settingsHTML() {
  const st = state.settings, sec = st.sec, meta = navList().find(n => n[0] === sec) || SET_NAV_BASE[0];
  return `<div class="scrim" data-close-settings></div>
  <div class="settings-dialog ${profileDirty() ? 'has-pill' : ''}" role="dialog" aria-modal="true" aria-label="Settings">
    <nav class="settings-rail" aria-label="Settings sections"><div class="sr-title">Settings</div>
      ${navList().map(([id, n, i]) => `<button class="nav ${sec === id ? 'sel' : ''}" data-set-sec="${id}" aria-current="${sec === id}" title="${n}">${ic(i)}<span class="lbl">${n}</span></button>`).join('')}</nav>
    <div class="settings-pane"><div class="pane-inner"><h2>${meta[1]}</h2>${settingsBody()}</div></div>
    <button class="icon-btn filled settings-close" data-close-settings aria-label="Close settings">${ic('x')}</button>
    <div class="savebar" ${profileDirty() ? '' : 'hidden'} role="region" aria-label="Unsaved changes"><span class="sb-t">Unsaved changes</span><button class="btn sm ghost" data-pf-cancel>Discard</button><button class="btn sm primary" data-pf-save>${ic('check', 'xs sb-ck')}<span>Save</span></button></div>
  </div>`;
}
function renderSettings(fresh = false) {
  const root = $('#settings-root');
  if (!state.settings) { root.innerHTML = ''; return; }
  const top = root.querySelector('.settings-pane')?.scrollTop || 0;
  const focusId = document.activeElement?.id;
  root.innerHTML = settingsHTML();
  glide(root.querySelector('.settings-rail'), '.nav.sel', 'rail');
  root.querySelectorAll('[data-glide]').forEach(c => glide(c, 'button.on', c.dataset.glide));
  if (fresh) root.querySelector('.pane-inner').classList.add('fresh');
  else root.querySelector('.settings-pane').scrollTop = top;
  if (focusId === 'pf-name') { const el = $('#pf-name'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  if (focusId === 'pf-sig') caretEnd($('#pf-sig'));
  H().afterSettings?.(root);
}
function updateSavebar() {
  const bar = $('#settings-root .savebar'); if (!bar) return;
  const dirty = profileDirty();
  if (dirty && bar.hidden) { bar.hidden = false; bar.classList.remove('out'); }
  if (dirty && bar.classList.contains('out')) bar.classList.remove('out');
  if (!dirty && !bar.hidden && !bar.classList.contains('saved')) { bar.classList.add('out'); setTimeout(() => { if (!profileDirty()) { bar.hidden = true; bar.classList.remove('out'); bar.querySelector('[data-pf-save] span').textContent = 'Save'; bar.querySelector('.sb-t').textContent = 'Unsaved changes'; } }, 180); }
  $('#settings-root .settings-dialog')?.classList.toggle('has-pill', !bar.hidden && !bar.classList.contains('out'));
}
let lastFocus = null;
function openSettings(sec) {
  closeMenu(true);
  if (state.settings) { state.settings.sec = sec; state.settings.editTag = null; renderSettings(true); return; }
  lastFocus = document.activeElement;
  state.settings = { sec, draft: { name: S.me.name, signature: state.prefs.signature } };
  showOverlay($('#settings-root'), () => renderSettings());
  $('#settings-root .nav.sel')?.focus({ preventScroll: true });
}
function closeSettings() {
  if (!state.settings || state.settings.closing) return;
  state.settings.closing = true;
  hideOverlay($('#settings-root'), () => {
    state.settings = null; renderSettings(); GLIDE.rail = null; Object.keys(GLIDE).filter(k => k.startsWith('seg:')).forEach(k => delete GLIDE[k]);
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  });
}
function deleteTag(id) {
  const i = S.tags.findIndex(x => x.id === id); const [tg] = S.tags.splice(i, 1);
  const had = msgs.filter(m => m.tags.includes(tg.id)); had.forEach(m => m.tags = m.tags.filter(x => x !== tg.id));
  if (state.folder === 'tag:' + tg.id) state.folder = 'inbox';
  renderSettings(); renderMain();
  toast(`Deleted “${tg.name}”`, () => { S.tags.splice(i, 0, tg); had.forEach(m => m.tags.push(tg.id)); renderSettings(); renderMain(); }, 'danger');
}

/* ---------- Events ---------- */
const SOON = { photo: 'Photo upload isn’t available right now.' };
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-id], [data-close-compose], [data-close-settings]');
  if (!t || t.closest('.menu')) return;
  const d = t.dataset;
  if (d.dd) return openDropdown(t);
  if ('more' in d) return act('more', t);
  if (d.star) { e.stopPropagation(); const m = msgs.find(x => x.id === d.star); m.starred = !m.starred; H().onStar?.(m); renderSide(); renderList(); renderRead(); popStar(d.star); return; }
  if (d.id) return select(d.id);
  if (d.folder) return goFolder(d.folder);
  if (d.acct) { const a = acctById(d.acct); if (!a || !a.connected) return openSettings('accounts'); return goFolder('inbox', state.acct === d.acct ? null : d.acct); }
  if ('addAccount' in d) return openSettings('accounts');
  if (d.openSettings) return openSettings(d.openSettings);
  if ('closeSettings' in d) return closeSettings();
  if (d.setSec) { if (state.settings.sec === d.setSec) return; state.settings.sec = d.setSec; state.settings.editTag = null; renderSettings(true); $('#settings-root .settings-pane').scrollTop = 0; return; }
  if (d.filter) { state.filter = d.filter; renderListHead(); renderList(); return; }
  if (d.sft) { state.sf[d.sft] = !state.sf[d.sft]; renderSide(); renderListHead(); renderList(); $(`[data-sft="${d.sft}"]`)?.focus({ preventScroll: true }); return; }
  if ('clearSearch' in d) { state.q = ''; state.sf = EMPTY_SF(); state.showSearchFilters = false; render(); return; }
  if (d.fmt) return runFormat(t);
  if ('compose' in d) return openCompose();
  if ('back' in d) { const to = state.pane === 'reading' ? 'list' : 'mailboxes'; setPane(to); if (to === 'list') state.sel = null; renderMain(); return; }
  if (d.act) return act(d.act, t);
  if ('toggleAi' in d) { state.aiClosed = !state.aiClosed; $('.ai-card')?.classList.toggle('closed', state.aiClosed); t.setAttribute('aria-expanded', !state.aiClosed); return; }
  if (d.summarize) { state.summarized[d.summarize] = 'loading'; renderRead(); setTimeout(() => { state.summarized[d.summarize] = 'done'; if (state.sel === d.summarize) renderRead(); }, 1100); return; }
  if (d.old) { state.openOld[d.old] = !state.openOld[d.old]; t.parentElement.classList.toggle('open', state.openOld[d.old]); t.setAttribute('aria-expanded', state.openOld[d.old]); return; }
  if (d.dl) return toast(`“${d.dl}” can’t be downloaded right now.`);
  // compose
  if ('closeCompose' in d) { if (saveT) saveDraft(); const had = state.compose?.draftId; return closeCompose(() => { if (had) toast('Draft saved'); }); }
  if ('cc' in d) { state.compose.showCc = !state.compose.showCc; rerenderCompose(state.compose.showCc ? 'cc' : 'to'); return; }
  if (d.rm) { const [f, i] = d.rm.split(':'); state.compose[f].splice(+i, 1); rerenderCompose(f); autosave(); return; }
  if (d.rmAtt) { state.compose.atts.splice(+d.rmAtt, 1); rerenderCompose(); autosave(); return; }
  if ('discard' in d) { const c = state.compose; clearTimeout(saveT); saveT = null; if (c.draftId) { const i = msgs.findIndex(m => m.id === c.draftId); if (i >= 0) { H().onDiscard?.(msgs[i]); msgs.splice(i, 1); } } return closeCompose(() => { renderMain(); toast('Draft discarded'); }); }
  if ('send' in d) {
    const c = state.compose; c.body = $('#c-body').innerHTML; c.subject = $('#c-subj').value;
    const pending = $('#c-to-input').value.trim(); if (pending) addRecipient('to', pending);
    if (!state.compose.to.length) { toast('Add at least one recipient'); return; }
    clearTimeout(saveT); saveT = null;
    if (H().onSend && H().isRealAcct?.(c.acct)) {   // real account: the server sends; the sheet stays open if it fails
      if (c.sending) return; c.sending = true; t.disabled = true;
      H().onSend(c, msgs.find(m => m.id === c.draftId)).then(() => { const i = msgs.findIndex(m => m.id === c.draftId); if (i >= 0) msgs.splice(i, 1); closeCompose(() => { renderMain(); toast('Sent'); }); })
        .catch(err => { c.sending = false; t.disabled = false; toast(err?.message || 'Couldn’t send. Try again.', null, 'danger'); });
      return;
    }
    let d0 = msgs.find(m => m.id === c.draftId);
    if (!d0) { d0 = { id: 's' + Date.now(), unread: false, starred: false, tags: [], thread: [], from: { ...S.me } }; msgs.push(d0); }
    Object.assign(d0, { folder: 'sent', acct: c.acct, to: c.to, subject: c.subject || '(no subject)', body: c.body, date: new Date(), attachments: c.atts, ai: { summary: 'A message you sent.', needs: 'No action needed', kind: 'none' } });
    return closeCompose(() => { renderMain(); toast('Moved to Sent'); });
  }
  // settings
  if (d.tog) {
    const key = d.tog, on = !t.classList.contains('on');
    t.classList.toggle('on', on); t.setAttribute('aria-checked', on);
    setTimeout(() => {
      if (key.startsWith('acct:')) state.prefs.notifyAcct[key.slice(5)] = on;
      else state.prefs[key] = on;
      renderSettings(); renderMain();
    }, 200);
    return;
  }
  if (d.pref) {
    if (d.pref === 'theme') { if (d.val === 'light') toast('Light theme is coming soon.'); return; }
    state.prefs[d.pref] = d.pref === 'lines' ? +d.val : d.val; renderSettings(); renderList(); $(`[data-pref="${d.pref}"][data-val="${d.val}"]`)?.focus({ preventScroll: true }); return;
  }
  if ('pfSave' in d) {
    const st = state.settings; S.me.name = st.draft.name.trim() || S.me.name; st.draft.name = S.me.name; state.prefs.signature = st.draft.signature;
    const bar = $('#settings-root .savebar'); bar.classList.add('saved'); bar.querySelector('[data-pf-save] span').textContent = 'Saved'; bar.querySelector('.sb-t').textContent = 'All changes saved';
    renderSide(); setTimeout(() => { bar.classList.remove('saved'); updateSavebar(); }, 900); return;
  }
  if ('pfCancel' in d) { const st = state.settings; st.draft = { name: S.me.name, signature: state.prefs.signature }; renderSettings(); return; }
  if (d.conn) { const a = acctById(d.conn); if (!a) return; a.connected = !a.connected; if (!a.connected && state.acct === a.id) state.acct = null; if (msgs.find(m => m.id === state.sel)?.acct === a.id && !a.connected) state.sel = null; renderSettings(); renderMain(); toast(a.connected ? `${a.email} reconnected` : `${a.email} disconnected`); return; }
  if (d.soon) return toast(SOON[d.soon] || `${d.soon} sign-in isn’t available right now.`);
  if (d.tagColor) { state.settings.tagDraft.name = $('#tag-name').value; state.settings.tagDraft.color = d.tagColor; renderSettings(); return; }
  if ('tagCancel' in d) { state.settings.editTag = null; renderSettings(); return; }
  if (d.tagSave) { const tg = tagById(d.tagSave), td = state.settings.tagDraft; const nm = $('#tag-name').value.trim(); if (nm) tg.name = nm; tg.color = td.color; state.settings.editTag = null; renderSettings(); render(); return; }
  if ('tagAdd' in d) {
    const inp = $('#new-tag'); const nm = inp.value.trim(); if (!nm) { inp.focus(); return; }
    S.tags.push({ id: 't' + Date.now(), name: nm, color: TAG_COLORS[S.tags.length % TAG_COLORS.length] });
    renderSettings(); renderMain(); return;
  }
});

document.addEventListener('keydown', e => {
  if (MENU.el) {
    const keys = { ArrowDown: [1], ArrowUp: [-1], Home: [0, 'home'], End: [0, 'end'] };
    if (keys[e.key]) { e.preventDefault(); return moveMenuFocus(...keys[e.key]); }
    if (e.key === 'Escape') { e.preventDefault(); const a = MENU.anchor, back = MENU.noRefocus && RTE_RANGE?.area?.isConnected ? RTE_RANGE.area : null; closeMenu(); if (back) restoreRange(back); else if (a?.isConnected) a.focus({ preventScroll: true }); return; }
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
  if (e.target.id === 'tag-name' && e.key === 'Enter') document.querySelector('[data-tag-save]')?.click();
});

let qT;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') {
    state.q = t.value; clearTimeout(qT);
    qT = setTimeout(() => {
      H().onSearch?.(state.q);
      const pos = t.selectionStart;
      renderSide(); renderListHead(); renderList();
      const ni = $('#q'); ni.focus(); ni.setSelectionRange(pos, pos);
      if (isNarrow() && state.pane === 'mailboxes') { setPane('list'); renderTop(); }
    }, 120);
    return;
  }
  if (t.dataset.rinput) { showSugg(t.dataset.rinput, t); return; }
  if (t.id === 'c-subj' || t.id === 'c-body') { state.compose[t.id === 'c-subj' ? 'subject' : 'body'] = t.id === 'c-body' ? t.innerHTML : t.value; if (t.id === 'c-subj') $('.sheet-h h2').textContent = t.value || 'New message'; autosave(); return; }
  if (t.id === 'pf-sig') { state.settings.draft.signature = t.innerHTML; updateSavebar(); return; }
  if (t.id === 'pf-name') { state.settings.draft.name = t.value; const b = $('#id-name'); if (b) b.textContent = t.value || S.me.name; updateSavebar(); return; }
});
document.addEventListener('focusin', e => { if (e.target.id === 'q' && !state.showSearchFilters) { state.showSearchFilters = true; renderListHead(); const ni = $('#q'); ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'c-file') { [...t.files].forEach(f => state.compose.atts.push({ name: f.name, size: fmtSize(f.size) })); rerenderCompose(); autosave(); }
});
document.addEventListener('pointerdown', e => { if (state.showSearchFilters && !hasQuery() && !e.target.closest('.list-head, .menu')) { state.showSearchFilters = false; renderListHead(); } });

matchMedia('(max-width: 860px)').addEventListener('change', ev => {
  if (!ev.matches) { if (!state.sel) state.sel = visible()[0]?.id || null; }
  else state.pane = state.sel ? 'reading' : 'list';
  render();
});

/* ---------- Bridge for letter-cloud.js (real accounts, Admin, banners) ---------- */
window.LetterApp = { S, msgs, state, FOLDERS, render, renderMain: () => renderMain(), renderSettings, renderSide, renderList, renderRead, toast, openSettings, closeSettings, goFolder, visible, isNarrow: () => isNarrow(), esc, ic, av, group, row, k, mail, tog, fitAll: el => fitAll(el) };

/* ---------- Boot ---------- */
if (!isNarrow()) state.sel = visible()[0]?.id || null;
render();
setTimeout(() => { state.loading = false; state.animRows = true; renderList(); renderRead(); }, 650);
document.fonts?.ready.then(() => { fitAll($('#list-body')); fitAll($('#read')); });
}
