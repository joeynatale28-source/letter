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
  showSearchFilters: false, sel: null, pane: 'mailboxes', loading: true, aiClosed: false, summarized: {},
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
const GREYS = ['#3A3A3A', '#444', '#4D4D4D', '#363636', '#525252'];
const av = (p, size = '', badge = '') => {
  const k = p.photo && PHOTO_CACHE[p.photo];
  const bg = GREYS[[...(p.name || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % GREYS.length];
  return `<span class="av ${size}" style="background:${bg}" title="${esc(p.name)}">${k ? `<img src="${k}" alt="">` : esc(initials(p.name))}${badge ? `<i class="badge" style="background:${badge}"></i>` : ''}</span>`;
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

/* ---------- Render: sidebar ---------- */
function renderSide() {
  const cnt = (n, dim) => n ? `<span class="count ${dim ? 'dim' : ''}">${n}</span>` : '';
  const isSel = f => !hasQuery() && state.folder === f && !state.acct;
  const accts = S.accounts.map(a => {
    const n = a.connected ? msgs.filter(m => m.acct === a.id && inFolder(m, 'inbox') && m.unread).length : 0;
    return `<button class="nav acct ${!hasQuery() && state.acct === a.id ? 'sel' : ''} ${a.connected ? '' : 'off'}" data-acct="${a.id}">
      ${av(a, 's30', a.color)}<span class="who"><b>${esc(a.name)} · ${esc(a.kind)}</b><span>${esc(a.email)}</span></span>${a.connected ? cnt(n) : '<span class="count dim">Off</span>'}</button>`;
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
  $('#side').innerHTML = `<div class="side-scroll">
    <div class="sec"><div class="sec-h">Accounts</div>${accts}
      <button class="nav add-row" data-add-account><span class="ring">${ic('plus', 'sm')}</span><span class="lbl">Add account</span></button></div>
    <div class="sec"><div class="sec-h">Mailboxes</div>${folders}</div>
    <div class="sec"><div class="sec-h">Folders</div>${custom}</div>
    <div class="sec"><div class="sec-h">Tags</div>${tags}</div>
  </div>
  <div class="me">${av(S.me, 's32')}<span class="who"><b>${esc(S.me.name)}</b><span>${esc(S.me.email)}</span></span>
    <button class="icon-btn" data-open-settings="profile" aria-label="Settings" title="Settings">${ic('gear')}</button></div>`;
}

/* ---------- Render: list ---------- */
function listTitle() {
  if (hasQuery()) return 'Search';
  if (state.acct) { const a = acctById(state.acct); return a.kind + ' inbox'; }
  return folderName(state.folder);
}
function renderListHead() {
  const f = state.sf;
  const folderOpts = [['', 'Any folder'], ...FOLDERS.map(x => [x.id, x.name]), ...S.customFolders.map(x => [x.id, x.name])];
  const sfOpen = state.showSearchFilters || hasQuery();
  const sel = (key, opts) => `<label class="chip ${f[key] ? 'on' : ''}"><select data-sf="${key}" aria-label="${key}">${opts.map(([v, l]) => `<option value="${v}" ${f[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  $('#list-head').innerHTML = `
    <div class="list-title"><div><h1 id="list-h1">${esc(listTitle())}</h1><div class="sub" id="list-sub"></div></div>
      <button class="compose-btn" data-compose>${ic('pen', 'sm')}Compose</button></div>
    <label class="search">${ic('search', 'sm')}<input id="q" type="text" enterkeyhint="search" placeholder="Search all accounts" value="${esc(state.q)}" autocomplete="off">
      ${hasQuery() ? `<button class="icon-btn" data-clear-search aria-label="Clear search">${ic('x', 'sm')}</button>` : ''}</label>
    ${sfOpen ? `<div class="chips" id="sfilters">
      <button class="chip ${f.att ? 'on' : ''}" data-sft="att">${ic('clip', 'xs')}Has attachment</button>
      <button class="chip ${f.unread ? 'on' : ''}" data-sft="unread">Unread</button>
      <button class="chip ${f.flagged ? 'on' : ''}" data-sft="flagged">${ic('star', 'xs')}Flagged</button>
      ${sel('folder', folderOpts)}
      ${sel('tag', [['', 'Any tag'], ...S.tags.map(t => [t.id, t.name])])}
      ${sel('date', [['', 'Any date'], ['today', 'Today'], ['week', 'Past 7 days'], ['month', 'Past 30 days']])}
    </div>` : `<div class="list-tools"><div class="seg" role="tablist">
      ${['all', 'unread', 'flagged'].map(k => `<button role="tab" class="${state.filter === k ? 'on' : ''}" data-filter="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div>`}`;
}
function renderList() {
  const body = $('#list-body');
  const cls = ['list-body', state.prefs.density === 'compact' ? 'compact' : '', 'lines-' + state.prefs.lines].join(' ');
  body.className = cls;
  const items = visible();
  const sub = $('#list-sub');
  if (sub) sub.textContent = hasQuery() ? `${items.length} result${items.length === 1 ? '' : 's'} across all accounts` : `${items.filter(m => m.unread).length} unread · ${items.length} total`;
  if (state.loading) {
    body.innerHTML = Array.from({ length: 7 }, (_, i) => `<div class="sk-row"><div class="sk c"></div><div><div class="sk sk-line" style="width:${40 + (i * 13) % 30}%"></div><div class="sk sk-line" style="width:${70 + (i * 7) % 25}%"></div><div class="sk sk-line" style="width:${55 + (i * 11) % 35}%"></div></div></div>`).join('');
    return;
  }
  if (!items.length) { body.innerHTML = emptyState(); return; }
  const q = state.q.trim();
  let g = '', html = '';
  for (const m of items) {
    const grp = groupOf(m.date);
    if (grp !== g) { html += `<div class="group-h">${grp}</div>`; g = grp; }
    const a = acctById(m.acct);
    const tags = m.tags.map(tagById).filter(Boolean).map(t => `<span class="tagchip" style="--c:${t.color}"><i></i>${esc(t.name)}</span>`).join('');
    const needs = state.prefs.needs && m.ai.kind !== 'none' ? `<span class="ai-badge needs" title="${esc(m.ai.needs)}">${ic(m.ai.kind === 'reply' ? 'reply' : 'check')}${m.ai.kind === 'reply' ? 'Needs reply' : 'Needs action'}</span>` : '';
    const sum = state.prefs.ai ? `<span class="ai-badge" title="Sample AI summary available">${ic('spark')}Summary</span>` : '';
    const showAcct = state.folder === 'inbox' && !state.acct || hasQuery();
    html += `<div class="row ${m.unread ? 'unread' : ''} ${state.sel === m.id ? 'sel' : ''}" data-id="${m.id}" role="button" tabindex="0" aria-label="${esc(m.from.name)}: ${esc(m.subject)}">
      ${m.unread ? '<i class="udot"></i>' : ''}
      ${av(m.from, '', showAcct ? a.color : '')}
      <div class="row-main">
        <div class="row-l1"><span class="from">${hl(m.folder === 'sent' || m.folder === 'drafts' ? 'To: ' + m.to.map(t => t.name).join(', ') : m.from.name, q)}${m.thread.length ? ` <span style="color:var(--ink3);font-weight:400">${m.thread.length + 1}</span>` : ''}</span>
          ${m.attachments.length ? `<span class="ico" title="Has attachments">${ic('clip', 'xs')}</span>` : ''}
          <button class="ico ${m.starred ? 'star-on' : ''}" data-star="${m.id}" aria-label="${m.starred ? 'Unstar' : 'Star'}">${ic('star', 'xs' + (m.starred ? ' filled' : ''))}</button>
          <span class="time">${rel(m.date)}</span></div>
        <div class="subj">${m.folder === 'drafts' ? '<span style="color:#F28B82">Draft</span> · ' : ''}${hl(m.subject, q)}</div>
        <div class="prev">${hl(snippetAround(preview(m), q), q)}</div>
        <div class="meta">${needs}${sum}${tags}</div>
      </div></div>`;
  }
  body.innerHTML = html;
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
function renderRead() {
  const el = $('#read');
  const m = msgs.find(x => x.id === state.sel);
  if (!m || state.loading) {
    el.innerHTML = state.loading ? `<div class="read-scroll"><div class="read-inner"><div style="display:flex;gap:14px"><div class="sk" style="width:56px;height:56px;border-radius:50%"></div><div style="flex:1"><div class="sk sk-line" style="width:40%"></div><div class="sk sk-line" style="width:60%"></div></div></div><div class="sk" style="height:28px;width:70%;margin:26px 0 18px"></div><div class="sk" style="height:96px;border-radius:14px;margin-bottom:22px"></div>${'<div class="sk sk-line" style="width:92%"></div>'.repeat(5)}</div></div>`
      : `<div class="empty" style="height:100%"><div><div class="ill">${ic('mail')}</div><h3>No message selected</h3><p>Choose a message from the list to read it here.</p></div></div>`;
    return;
  }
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
          ${state.prefs.needs ? `<div class="ai-needs"><span>What this needs</span><span class="needs-pill ${m.ai.kind === 'none' ? 'none' : ''}">${ic(m.ai.kind === 'reply' ? 'reply' : m.ai.kind === 'action' ? 'check' : 'check', 'xs')}${esc(m.ai.needs)}</span></div>` : ''}
        </div></div></div>`;
    }
  }
  const old = [...m.thread].sort((x, y) => x.date - y.date).map((t, i) => {
    const k = m.id + ':' + i, open = state.openOld[k];
    return `<div class="old"><button class="old-h" data-old="${k}" aria-expanded="${!!open}">${av(t.from, 's30')}<span class="n">${esc(t.from.name)}</span><span class="s">${open ? '' : esc(plain(t.body))}</span><span class="d">${rel(t.date)}</span></button>${open ? `<div class="body">${t.body}</div>` : ''}</div>`;
  }).join('');
  const atts = m.attachments.map(f => {
    const ext = f.name.split('.').pop().toUpperCase().slice(0, 4);
    return `<button class="att" data-dl="${esc(f.name)}" title="Download ${esc(f.name)}"><span class="ft">${esc(ext)}</span><span><span class="nm">${esc(f.name)}</span><span class="sz">${esc(f.size)}</span></span><span class="dl">${ic('download', 'sm')}</span></button>`;
  }).join('');
  el.innerHTML = `<div class="read-scroll"><article class="read-inner">
    <div class="read-head">${av(m.from, 's56')}
      <div class="who"><div class="name">${esc(m.from.name)}</div><div class="addr">${esc(m.from.email)}</div>
        <div class="to">To ${esc(m.to.map(t => t.name).join(', '))}</div></div>
      <div><div class="when">${full(m.date)}</div>
        <div class="read-actions">
          <button class="icon-btn ${m.starred ? 'on' : ''}" data-star="${m.id}" title="${m.starred ? 'Unstar' : 'Star'}" aria-label="Star">${ic('star', m.starred ? 'filled' : '')}</button>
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
    <button class="btn ghost" data-act="move">${ic('move', 'sm')}Move to…</button>
  </div>`;
}

/* ---------- Header / pane ---------- */
function renderTop() {
  const app = $('#app');
  app.dataset.pane = state.pane;
  const m = msgs.find(x => x.id === state.sel);
  $('#top-title').textContent = state.pane === 'reading' && m ? '' : state.pane === 'list' ? listTitle() : '';
  $('#back-lbl').textContent = state.pane === 'reading' ? listTitle() : 'Mailboxes';
}
function render() { renderTop(); renderSide(); renderListHead(); renderList(); renderRead(); renderOverlays(); }
const renderMain = () => { renderTop(); renderSide(); renderList(); renderRead(); };

/* ---------- Loading simulation ---------- */
let loadT;
function load(ms = 450) {
  state.loading = true; renderList(); renderRead();
  clearTimeout(loadT);
  loadT = setTimeout(() => { state.loading = false; renderList(); renderRead(); }, ms);
}

/* ---------- Toasts ---------- */
function toast(text, undo) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  if (undo) t.querySelector('button').onclick = () => { undo(); t.remove(); };
  $('#toasts').append(t);
  setTimeout(() => t.remove(), 4200);
}

/* ---------- Actions ---------- */
const isNarrow = () => matchMedia('(max-width: 860px)').matches;
function select(id) {
  const m = msgs.find(x => x.id === id);
  if (!m) return;
  if (m.folder === 'drafts') { openCompose({ draft: m }); return; }
  state.sel = id; m.unread = false;
  if (isNarrow()) state.pane = 'reading';
  renderMain();
  $('#read .read-scroll')?.scrollTo(0, 0);
}
function goFolder(f, acct = null) {
  state.folder = f; state.acct = acct; state.q = ''; state.sf = { att: false, unread: false, flagged: false, folder: '', tag: '', date: '' };
  state.showSearchFilters = false; state.filter = 'all';
  if (isNarrow()) state.pane = 'list';
  const first = visible()[0];
  state.sel = !isNarrow() && first ? first.id : (isNarrow() ? null : null);
  if (first && !isNarrow()) first.unread = first.unread; // keep unread until opened
  render(); load(380);
}
function act(kind) {
  const m = msgs.find(x => x.id === state.sel);
  if (!m) return;
  const list = visible(), idx = list.findIndex(x => x.id === m.id);
  const nextSel = () => { const l = visible(); state.sel = isNarrow() ? null : (l[Math.min(idx, l.length - 1)]?.id || null); if (isNarrow()) state.pane = 'list'; };
  const moveTo = (to, label) => {
    const from = m.folder; m.folder = to; nextSel(); renderMain();
    toast(label, () => { m.folder = from; state.sel = m.id; renderMain(); });
  };
  if (kind === 'reply' || kind === 'replyAll' || kind === 'forward') return openCompose({ mode: kind, msg: m });
  if (kind === 'archive') return moveTo('archive', 'Archived');
  if (kind === 'delete') {
    if (m.folder === 'trash') { const i = msgs.indexOf(m); msgs.splice(i, 1); nextSel(); renderMain(); return toast('Deleted forever (sample only)'); }
    return moveTo('trash', 'Moved to Trash');
  }
  if (kind === 'unread') { m.unread = true; state.sel = isNarrow() ? null : m.id; if (isNarrow()) state.pane = 'list'; renderMain(); return toast('Marked as unread'); }
  if (kind === 'move') {
    const btn = document.querySelector('[data-act="move"]');
    const r = btn.getBoundingClientRect();
    const dests = [['inbox', 'Inbox'], ['archive', 'Archive'], ['spam', 'Spam'], ...S.customFolders.map(f => [f.id, f.name])].filter(([id]) => id !== m.folder);
    openMenu(r, `<div class="mh">Move to</div>${dests.map(([id, n]) => `<button data-move-to="${id}">${ic(id === 'inbox' ? 'inbox' : id === 'archive' ? 'archive' : id === 'spam' ? 'spam' : 'folder', 'sm')}${esc(n)}</button>`).join('')}`, el => {
      el.addEventListener('click', e => { const b = e.target.closest('[data-move-to]'); if (!b) return; closeMenu(); moveTo(b.dataset.moveTo, 'Moved to ' + folderName(b.dataset.moveTo)); });
    });
  }
}
function openMenu(rect, html, bind) {
  closeMenu();
  const el = document.createElement('div');
  el.className = 'menu'; el.innerHTML = html; el.id = 'menu';
  document.body.append(el);
  const w = el.offsetWidth, h = el.offsetHeight;
  let top = rect.top - h - 8; if (top < 8) top = rect.bottom + 8;
  el.style.top = top + 'px';
  el.style.left = Math.max(8, Math.min(rect.left, innerWidth - w - 8)) + 'px';
  bind?.(el);
  setTimeout(() => document.addEventListener('click', outside), 0);
}
function outside(e) { if (!e.target.closest('#menu')) closeMenu(); }
function closeMenu() { $('#menu')?.remove(); document.removeEventListener('click', outside); }

/* ---------- Compose ---------- */
let saveT;
function openCompose({ mode, msg, draft } = {}) {
  const sig = state.prefs.signature ? `\n\n${state.prefs.signature}` : '';
  let c = { to: [], cc: [], bcc: [], showCc: false, subject: '', body: sig, acct: state.acct || 'g', atts: [], saved: '', draftId: null };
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
  renderOverlays();
  setTimeout(() => (c.to.length ? $('#c-body') : $('#c-to-input'))?.focus(), 50);
}
function autosave() {
  const c = state.compose; if (!c) return;
  c.saved = 'Saving…'; updateSaved();
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    if (!state.compose) return;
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
function updateSaved() { const s = $('#c-saved'); if (s) s.innerHTML = state.compose.saved === 'Saved' ? `${ic('check', 'xs')}Saved` : esc(state.compose.saved); }
function chipsHTML(list, field) { return list.map((r, i) => `<span class="rchip">${av(r, 's24')}${esc(r.name || r.email)}<button data-rm="${field}:${i}" aria-label="Remove ${esc(r.name || r.email)}">${ic('x', 'xs')}</button></span>`).join(''); }
function composeHTML(c) {
  const rf = (field, label) => `<div class="field"><label for="c-${field}-input">${label}</label><div class="to-wrap" data-field="${field}"><span class="rchips">${chipsHTML(c[field], field)}</span><input id="c-${field}-input" data-rinput="${field}" autocomplete="off" placeholder="${c[field].length ? '' : 'Name or email'}"></div>${field === 'to' && !c.showCc ? '<button class="cc-toggle" data-cc>Cc/Bcc</button>' : ''}</div>`;
  return `<div class="scrim" data-close-compose></div>
  <div class="sheet" role="dialog" aria-label="New message">
    <div class="sheet-h"><h2>${c.subject ? esc(c.subject) : 'New message'}</h2><span class="saved" id="c-saved"></span><button class="icon-btn" data-close-compose aria-label="Close">${ic('x')}</button></div>
    <div class="field"><label for="c-from">From</label><select id="c-from">${S.accounts.filter(a => a.connected).map(a => `<option value="${a.id}" ${c.acct === a.id ? 'selected' : ''}>${esc(a.name)} · ${esc(a.email)}</option>`).join('')}</select></div>
    ${rf('to', 'To')}${c.showCc ? rf('cc', 'Cc') + rf('bcc', 'Bcc') : ''}
    <div class="field"><label for="c-subj">Subject</label><input id="c-subj" value="${esc(c.subject)}" placeholder="Subject"></div>
    <textarea class="compose-body" id="c-body" placeholder="Write your message…">${esc(c.body)}</textarea>
    ${c.atts.length ? `<div class="compose-atts">${c.atts.map((a, i) => `<span class="rchip" style="padding-left:10px">${ic('clip', 'xs')}${esc(a.name)} <span style="color:var(--ink3)">${esc(a.size)}</span><button data-rm-att="${i}" aria-label="Remove attachment">${ic('x', 'xs')}</button></span>`).join('')}</div>` : ''}
    <div class="sheet-f"><label class="btn ghost" style="cursor:pointer">${ic('clip', 'sm')}Attach<input type="file" id="c-file" multiple hidden></label>
      <span class="spacer"></span>
      <button class="btn ghost" data-discard>Discard</button>
      <button class="btn primary" data-send>${ic('send', 'sm')}Send</button></div>
  </div>`;
}
const fmtSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
function addRecipient(field, text) {
  const c = state.compose; text = text.trim().replace(/,$/, '');
  if (!text) return;
  const known = S.contacts.find(p => p.email.toLowerCase() === text.toLowerCase() || p.name.toLowerCase() === text.toLowerCase());
  c[field].push(known ? { ...known } : { name: text, email: text });
  rerenderCompose(field); autosave();
}
function rerenderCompose(focusField) {
  const body = $('#c-body')?.value, subj = $('#c-subj')?.value;
  if (body != null) state.compose.body = body;
  if (subj != null) state.compose.subject = subj;
  renderOverlays();
  updateSaved();
  if (focusField) $(`#c-${focusField}-input`)?.focus();
}
function showSugg(field, val) {
  const wrap = document.querySelector(`.to-wrap[data-field="${field}"]`);
  wrap.querySelector('.sugg')?.remove();
  const v = val.trim().toLowerCase(); if (!v) return;
  const hits = S.contacts.filter(p => (p.name + ' ' + p.email).toLowerCase().includes(v) && !state.compose[field].some(r => r.email === p.email)).slice(0, 5);
  if (!hits.length) return;
  const el = document.createElement('div');
  el.className = 'menu sugg';
  el.innerHTML = hits.map(p => `<button data-pick="${esc(p.email)}">${av(p, 's24')}<span style="display:grid;line-height:1.2"><span style="color:var(--ink)">${esc(p.name)}</span><span style="font-size:11.5px;color:var(--ink3)">${esc(p.email)}</span></span></button>`).join('');
  el.addEventListener('mousedown', e => { const b = e.target.closest('[data-pick]'); if (b) { e.preventDefault(); addRecipient(field, b.dataset.pick); } });
  wrap.append(el);
}

/* ---------- Settings ---------- */
const SET_NAV = [['profile', 'Profile', 'user'], ['accounts', 'Accounts', 'at'], ['appearance', 'Appearance', 'contrast'], ['notifications', 'Notifications', 'bell'], ['tags', 'Tags', 'tag'], ['ai', 'AI', 'spark'], ['about', 'About', 'info']];
const TAG_COLORS = ['#5B8DEF', '#3FB8AF', '#E0A84A', '#E26D9C', '#9B7BEA', '#7FB069', '#E5534B', '#A3A3A3'];
const tog = (key, on, label) => `<button class="tog ${on ? 'on' : ''}" data-tog="${key}" role="switch" aria-checked="${on}" aria-label="${esc(label)}"></button>`;
function settingsHTML() {
  const sec = state.settings.sec, p = state.prefs;
  const row = (k, sub, ctl) => `<div class="set-row"><div class="k"><b>${k}</b>${sub ? `<span>${sub}</span>` : ''}</div>${ctl}</div>`;
  const seg = (key, opts, cur) => `<div class="seg">${opts.map(([v, l, dis]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-pref="${key}" data-val="${v}" ${dis ? 'disabled title="Coming in a later step" style="opacity:.45;cursor:not-allowed"' : ''}>${l}</button>`).join('')}</div>`;
  let main = '';
  if (sec === 'profile') main = `<h3>Profile</h3><p class="lead">How you appear to the people you write to.</p>
    <div class="card"><div class="set-row">${av(S.me, 's72')}<div class="k"><b>${esc(S.me.name)}</b><span>${esc(S.me.email)}</span></div><button class="btn" data-soon="Photo upload">Change photo</button></div>
    <div class="form-grid"><label>Name<input class="inp" id="pf-name" value="${esc(S.me.name)}"></label><label>Email<input class="inp" value="${esc(S.me.email)}" disabled></label>
    <label>Signature<textarea class="inp" id="pf-sig">${esc(p.signature)}</textarea></label></div></div><p class="note">Sample profile. Changes stay in this browser tab.</p>`;
  if (sec === 'accounts') main = `<h3>Accounts</h3><p class="lead">Mail from every connected account appears in one inbox.</p>
    <div class="card">${S.accounts.map(a => `<div class="set-row">${av(a, 's44', a.color)}<div class="k"><b>${esc(a.name)} · ${esc(a.kind)}</b><span>${esc(a.email)} · ${a.connected ? 'Connected (sample)' : 'Disconnected'}</span></div>
      <button class="btn ${a.connected ? 'danger' : 'primary'}" data-conn="${a.id}">${a.connected ? 'Disconnect' : 'Reconnect'}</button></div>
      <div class="set-row" style="padding-left:74px"><div class="k"><b>Sync</b><span>How often to check and how far back</span></div>
        <select class="inp" data-sync="${a.id}:sync">${[['1', 'Every minute'], ['5', 'Every 5 min'], ['15', 'Every 15 min'], ['60', 'Hourly']].map(([v, l]) => `<option value="${v}" ${a.sync === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select class="inp" data-sync="${a.id}:days">${[['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'Last year'], ['all', 'All mail']].map(([v, l]) => `<option value="${v}" ${a.days === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`).join('')}</div>
    <div class="card"><div class="card-h">Connect an account</div>
      ${[['G', 'Gmail'], ['P', 'Proton Mail'], ['@', 'Other (IMAP)']].map(([l, n]) => row(`<span style="display:flex;align-items:center;gap:10px"><span class="provider">${l}</span>${n}</span>`, '', `<button class="btn" data-soon="Connecting ${n}">Connect</button>`)).join('')}</div>
    <p class="note">Real connections come in a later step. These rows are the surfaces they will use.</p>`;
  if (sec === 'appearance') main = `<h3>Appearance</h3><p class="lead">Make the list as calm or as dense as you like.</p>
    <div class="card">${row('Theme', 'Light mode comes later', seg('theme', [['dark', 'Dark'], ['light', 'Light', true]], 'dark'))}
    ${row('Density', 'Row height in the message list', seg('density', [['comfortable', 'Comfortable'], ['compact', 'Compact']], p.density))}
    ${row('Preview lines', 'Lines of message text under each subject', seg('lines', [[0, 'None'], [1, '1 line'], [2, '2 lines']], p.lines))}</div>`;
  if (sec === 'notifications') main = `<h3>Notifications</h3><p class="lead">Quiet by default.</p>
    <div class="card">${row('New mail alerts', 'Show an alert when mail arrives', tog('notify', p.notify, 'New mail alerts'))}${row('Sound', 'Play a soft sound with alerts', tog('sound', p.sound, 'Sound'))}</div>
    <div class="card"><div class="card-h">Per account</div>${S.accounts.map(a => row(`<span style="display:flex;align-items:center;gap:10px">${av(a, 's24', a.color)}${esc(a.email)}</span>`, '', tog('acct:' + a.id, p.notifyAcct[a.id] && p.notify, 'Alerts for ' + a.email))).join('')}</div>
    <p class="note">Preview only: no alerts are sent.</p>`;
  if (sec === 'tags') {
    const ed = state.settings.editTag;
    main = `<h3>Tags</h3><p class="lead">Tags are the only color in Letter, so keep them few.</p>
    <div class="card">${S.tags.length ? S.tags.map(t => ed === t.id ? `<div class="set-row"><span class="tag-dot" style="background:${t.color}"></span><input class="inp" id="tag-name" value="${esc(t.name)}" style="flex:1;width:auto"><div class="swatches">${TAG_COLORS.map(c => `<button class="sw ${t.color === c ? 'on' : ''}" style="background:${c}" data-tag-color="${t.id}:${c}" aria-label="Color ${c}"></button>`).join('')}</div><button class="btn primary" data-tag-save="${t.id}">Done</button></div>`
      : `<div class="set-row"><span class="tag-dot" style="background:${t.color}"></span><div class="k"><b>${esc(t.name)}</b><span>${msgs.filter(m => m.tags.includes(t.id)).length} messages</span></div><button class="btn ghost" data-tag-edit="${t.id}">Edit</button><button class="btn ghost danger" data-tag-del="${t.id}">Delete</button></div>`).join('')
      : `<div class="empty" style="padding:36px 16px"><div><div class="ill">${ic('tag')}</div><h3>No tags yet</h3><p>Create a tag to group related mail.</p></div></div>`}</div>
    <div class="card"><div class="set-row"><input class="inp" id="new-tag" placeholder="New tag name" style="flex:1;width:auto"><button class="btn primary" data-tag-add>${ic('plus', 'sm')}Add tag</button></div></div>`;
  }
  if (sec === 'ai') main = `<h3>AI</h3><p class="lead">Short summaries and a clear next step for each email.</p>
    <div class="card">${row('Summaries', 'Show the summary card and list badge', tog('ai', p.ai, 'Summaries'))}${row('What it needs', 'Detect replies and actions, and show “Needs reply” badges', tog('needs', p.needs, 'What it needs'))}</div>
    <p class="note">No AI is connected yet. Every summary you see is hand-written sample text.</p>`;
  if (sec === 'about') main = `<h3>About</h3><p class="lead">Letter is a working title.</p>
    <div class="card">${row('Version', '', '<span style="color:var(--ink2)">0.1.0 · UI preview</span>')}${row('Accounts', '', `<span style="color:var(--ink2)">${S.accounts.filter(a => a.connected).length} sample accounts</span>`)}${row('Data', '', '<span style="color:var(--ink2)">Sample data only. Nothing is sent or stored.</span>')}</div>
    <div class="card"><div class="card-h">Preview states (for design review)</div>
      ${row('Empty inbox', 'Show the Inbox with no mail', tog('demoEmpty', state.demoEmpty, 'Empty inbox'))}
      ${row('Loading state', 'Show the list and message skeletons for 3 seconds', '<button class="btn" data-demo-load>Show</button>')}</div>`;
  return `<div class="settings" role="dialog" aria-label="Settings">
    <header class="top"><button class="back" style="display:inline-flex" data-close-settings>${ic('left')}Mail</button><h2>Settings</h2><span class="spacer"></span><span class="pill-sample">Sample data</span></header>
    <div class="set-cols"><nav class="set-nav">${SET_NAV.map(([id, n, i]) => `<button class="nav ${sec === id ? 'sel' : ''}" data-set-sec="${id}">${ic(i)}<span class="lbl">${n}</span></button>`).join('')}</nav>
    <div class="set-main"><div class="set-inner">${main}</div></div></div></div>`;
}

function renderOverlays() {
  $('#compose-root').innerHTML = state.compose ? composeHTML(state.compose) : '';
  $('#settings-root').innerHTML = state.settings ? settingsHTML() : '';
  if (state.compose) updateSaved();
}

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-id], label.chip, [data-close-compose]');
  if (!t) return;
  const d = t.dataset;
  if (d.star) { e.stopPropagation(); const m = msgs.find(x => x.id === d.star); m.starred = !m.starred; renderMain(); return; }
  if (d.id) return select(d.id);
  if (d.folder) return goFolder(d.folder);
  if (d.acct) { const a = acctById(d.acct); if (!a.connected) { state.settings = { sec: 'accounts' }; return renderOverlays(); } return goFolder('inbox', state.acct === d.acct ? null : d.acct); }
  if ('addAccount' in d) { state.settings = { sec: 'accounts' }; return renderOverlays(); }
  if (d.openSettings) { state.settings = { sec: d.openSettings }; return renderOverlays(); }
  if ('closeSettings' in d) { state.settings = null; return render(); }
  if (d.setSec) { state.settings.sec = d.setSec; state.settings.editTag = null; renderOverlays(); $('.set-main')?.scrollTo(0, 0); return; }
  if (d.filter) { state.filter = d.filter; renderListHead(); renderList(); return; }
  if (d.sft) { state.sf[d.sft] = !state.sf[d.sft]; renderSide(); renderListHead(); renderList(); return; }
  if ('clearSearch' in d) { state.q = ''; state.sf = { att: false, unread: false, flagged: false, folder: '', tag: '', date: '' }; state.showSearchFilters = false; render(); return; }
  if ('compose' in d) return openCompose();
  if ('back' in d) { state.pane = state.pane === 'reading' ? 'list' : 'mailboxes'; if (state.pane === 'list') state.sel = null; renderMain(); return; }
  if (d.act) return act(d.act);
  if ('toggleAi' in d) { state.aiClosed = !state.aiClosed; $('.ai-card')?.classList.toggle('closed', state.aiClosed); t.setAttribute('aria-expanded', !state.aiClosed); return; }
  if (d.summarize) { state.summarized[d.summarize] = 'loading'; renderRead(); setTimeout(() => { state.summarized[d.summarize] = 'done'; if (state.sel === d.summarize) renderRead(); }, 1100); return; }
  if (d.old) { state.openOld[d.old] = !state.openOld[d.old]; renderRead(); return; }
  if (d.dl) return toast(`“${d.dl}” is a sample attachment, so there is no file to download yet.`);
  // compose
  if ('closeCompose' in d) { const c = state.compose; state.compose = null; renderOverlays(); if (c?.draftId) toast('Draft saved'); return; }
  if ('cc' in d) { state.compose.showCc = true; rerenderCompose('cc'); return; }
  if (d.rm) { const [f, i] = d.rm.split(':'); state.compose[f].splice(+i, 1); rerenderCompose(f); autosave(); return; }
  if (d.rmAtt) { state.compose.atts.splice(+d.rmAtt, 1); rerenderCompose(); autosave(); return; }
  if ('discard' in d) { const c = state.compose; if (c.draftId) { const i = msgs.findIndex(m => m.id === c.draftId); if (i >= 0) msgs.splice(i, 1); } state.compose = null; renderOverlays(); renderMain(); toast('Draft discarded'); return; }
  if ('send' in d) {
    const c = state.compose; c.body = $('#c-body').value; c.subject = $('#c-subj').value;
    const pending = $('#c-to-input').value.trim(); if (pending) addRecipient('to', pending);
    if (!state.compose.to.length) { toast('Add at least one recipient'); return; }
    clearTimeout(saveT);
    let d0 = msgs.find(m => m.id === c.draftId);
    if (!d0) { d0 = { id: 's' + Date.now(), unread: false, starred: false, tags: [], thread: [], from: { ...S.me }, ai: { summary: 'A message you sent.', needs: 'No action needed', kind: 'none' } }; msgs.push(d0); }
    Object.assign(d0, { folder: 'sent', acct: c.acct, to: c.to, subject: c.subject || '(no subject)', body: `<p>${esc(c.body).replace(/\n/g, '<br>')}</p>`, date: new Date(), attachments: c.atts, ai: { summary: 'A message you sent.', needs: 'No action needed', kind: 'none' } });
    state.compose = null; renderOverlays(); renderMain();
    toast('Added to Sent. This is a preview, so nothing was actually sent.');
    return;
  }
  // settings
  if (d.tog) {
    const k = d.tog;
    if (k === 'demoEmpty') { state.demoEmpty = !state.demoEmpty; state.sel = null; }
    else if (k.startsWith('acct:')) state.prefs.notifyAcct[k.slice(5)] = !state.prefs.notifyAcct[k.slice(5)];
    else state.prefs[k] = !state.prefs[k];
    renderOverlays(); renderMain(); return;
  }
  if (d.pref) { if (t.disabled) return; state.prefs[d.pref] = d.pref === 'lines' ? +d.val : d.val; renderOverlays(); renderList(); return; }
  if (d.conn) { const a = acctById(d.conn); a.connected = !a.connected; if (!a.connected && state.acct === a.id) state.acct = null; if (msgs.find(m => m.id === state.sel)?.acct === a.id && !a.connected) state.sel = null; renderOverlays(); renderMain(); toast(a.connected ? `${a.email} reconnected (sample)` : `${a.email} disconnected (sample). Its mail is hidden.`); return; }
  if (d.soon) return toast(`${d.soon} comes in a later step.`);
  if (d.tagEdit) { state.settings.editTag = d.tagEdit; renderOverlays(); $('#tag-name')?.focus(); return; }
  if (d.tagColor) { const [id, c] = d.tagColor.split(':'); const tg = tagById(id); const nm = $('#tag-name')?.value; if (nm) tg.name = nm; tg.color = c; renderOverlays(); renderMain(); return; }
  if (d.tagSave) { const tg = tagById(d.tagSave); const nm = $('#tag-name').value.trim(); if (nm) tg.name = nm; state.settings.editTag = null; renderOverlays(); render(); return; }
  if (d.tagDel) {
    const i = S.tags.findIndex(x => x.id === d.tagDel); const [tg] = S.tags.splice(i, 1);
    const had = msgs.filter(m => m.tags.includes(tg.id)); had.forEach(m => m.tags = m.tags.filter(x => x !== tg.id));
    if (state.folder === 'tag:' + tg.id) state.folder = 'inbox';
    renderOverlays(); renderMain();
    toast(`Deleted “${tg.name}”`, () => { S.tags.splice(i, 0, tg); had.forEach(m => m.tags.push(tg.id)); renderOverlays(); renderMain(); });
    return;
  }
  if ('tagAdd' in d) {
    const inp = $('#new-tag'); const nm = inp.value.trim(); if (!nm) { inp.focus(); return; }
    S.tags.push({ id: 't' + Date.now(), name: nm, color: TAG_COLORS[S.tags.length % TAG_COLORS.length] });
    renderOverlays(); renderMain(); return;
  }
  if ('demoLoad' in d) { state.settings = null; renderOverlays(); load(3000); return; }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#menu')) return closeMenu();
    if (state.compose) { state.compose = null; return renderOverlays(); }
    if (state.settings) { state.settings = null; return render(); }
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.row')) { e.preventDefault(); select(e.target.dataset.id); }
  const ri = e.target.dataset?.rinput;
  if (ri && (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') && e.target.value.trim()) { e.preventDefault(); const first = e.target.closest('.to-wrap').querySelector('.sugg [data-pick]'); addRecipient(ri, first && e.key !== ',' ? first.dataset.pick : e.target.value); }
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
      if (isNarrow() && state.pane === 'mailboxes') { state.pane = 'list'; renderTop(); }
    }, 120);
    return;
  }
  if (t.dataset.rinput) { showSugg(t.dataset.rinput, t.value); return; }
  if (t.id === 'c-subj' || t.id === 'c-body') { state.compose[t.id === 'c-subj' ? 'subject' : 'body'] = t.value; if (t.id === 'c-subj') $('.sheet-h h2').textContent = t.value || 'New message'; autosave(); return; }
  if (t.id === 'pf-sig') { state.prefs.signature = t.value; return; }
  if (t.id === 'pf-name') { S.me.name = t.value || 'Alex Rivera'; renderSide(); return; }
});
document.addEventListener('focusin', e => { if (e.target.id === 'q' && !state.showSearchFilters) { state.showSearchFilters = true; renderListHead(); const ni = $('#q'); ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.sf) { state.sf[t.dataset.sf] = t.value; renderSide(); renderListHead(); renderList(); return; }
  if (t.id === 'c-from') { state.compose.acct = t.value; autosave(); return; }
  if (t.id === 'c-file') { [...t.files].forEach(f => state.compose.atts.push({ name: f.name, size: fmtSize(f.size) })); rerenderCompose(); autosave(); return; }
  if (t.dataset.sync) { const [id, k] = t.dataset.sync.split(':'); acctById(id)[k] = t.value; toast('Sync setting saved (sample)'); }
});
document.addEventListener('focusout', e => { const ri = e.target.dataset?.rinput; if (ri) setTimeout(() => document.querySelector(`.to-wrap[data-field="${ri}"] .sugg`)?.remove(), 120); });
// Leaving the search box empty collapses the filter row
document.addEventListener('mousedown', e => { if (state.showSearchFilters && !hasQuery() && !e.target.closest('.list-head')) { state.showSearchFilters = false; renderListHead(); } });

matchMedia('(max-width: 860px)').addEventListener('change', ev => {
  if (!ev.matches) { if (!state.sel) state.sel = visible()[0]?.id || null; }
  else state.pane = state.sel ? 'reading' : 'list';
  render();
});

/* ---------- Boot ---------- */
if (!isNarrow()) state.sel = visible()[0]?.id || null;
render();
setTimeout(() => { state.loading = false; renderList(); renderRead(); }, 650);
}
