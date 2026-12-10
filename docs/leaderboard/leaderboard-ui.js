const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const GROUPS = [
  ['Combat', [
    { t: 'Kills', modes: [['kills', 'All'], ['melee', 'Melee'], ['ranged', 'Ranged'], ['cav', 'Cav'], ['recruits', 'Low tier'], ['headshots', 'Headshots']] },
    { t: 'Score', modes: [['score', 'Score']] },
    { t: 'No-death runs', modes: [['runs250', '250'], ['runs500', '500'], ['runs1000', '1000']] },
    { t: 'Crowd Event Kills', modes: [['crowd', 'Crowd']] }]],
  ['Progress', [
    { t: 'Waves', modes: [['waves', 'Waves']] }, { t: 'Wins', modes: [['wins', 'Wins']] }, { t: 'Quests', modes: [['quests', 'Quests']] },
    { t: 'Top points', modes: [['points', 'Points']] }, { t: 'Bosses', modes: [['bosses', 'Bosses']] }, { t: 'End bosses', modes: [['finals', 'End bosses']] }]],
  ['Loot and activity', [
    { t: 'Chests', modes: [['chests', 'Leg'], ['chestsOpened', 'Regular']] },
    { t: 'Lootboxes', modes: [['boxes', 'Lootboxes']] }, { t: 'Commands', modes: [['commands', 'Commands']] }, { t: 'Animations', modes: [['animations', 'Animations']] }]],
];
const WEAPONS = { w1h: 'One-handed', w2h: 'Two-handed', pole: 'Polearms', spear: 'Spears', bow: 'Bows', xbow: 'Crossbows', throw: 'Throwing', firearm: 'Firearms', magic: 'Magic', other: 'Other' };
const EXTRA_WEAPON_CARDS = [['shielding', 'Shielding'], ['silver', 'Wizard Buffs']];
const CHAMPS = { kills: 'Kills', score: 'Score', quests: 'Quests', waves: 'Waves' };
const TILES = [['games_won', 'Games won', 1], ['maps_played', 'Maps played', 1], ['waves', 'Player waves'], ['kills', 'Bots killed'], ['bosses', 'Bosses slain'], ['finals', 'End bosses'], ['quests', 'Quests done'], ['active_players', 'Active players']];

const fmt = (n) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
const monthName = (id) => `${MONTHS[+id.slice(5) - 1]} ${id.slice(0, 4)}`;
const day = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`; };
const safeUrl = (u) => (/^https:\/\/www\.youtube\.com\//.test(u || '') ? u : null);


const tidy = (s) => String(s ?? '')
  .replace(/\s*\([^()]*\borgani[sz]ers?\b[^()]*\)/gi, '')
  .replace(/\s*\bUTC\b/gi, '')
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu, '')
  .replace(/\(\s*\)/g, '')
  .replace(/\s{2,}/g, ' ')
  .trim();
const normalizeEvent = (e) => ({
  ...e,
  title: tidy(e.title), by: tidy(e.by), dateLabel: tidy(e.dateLabel), rules: tidy(e.rules),
  video: e.video && { url: e.video.url, label: tidy(e.video.label).replace(/[\s\u2190-\u21FF\u2B00-\u2BFF]+$/, '') || 'Video' },
  lines: (e.lines || []).map((l) => ({ t: l.t, x: tidy(l.x) })).filter((l) => l.x),
});

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  for (const k of kids.flat()) if (k != null) e.append(k);
  return e;
}

const CSS = `
.lb-tools{display:flex;align-items:center;gap:12px;margin-left:auto}
.lb-tools .page-size-control{margin-left:0}
.lb-btn{display:inline-flex;align-items:center;gap:8px;min-height:37px;padding:8px 14px 8px 11px;font:inherit;color:#758070;background:rgba(8,11,8,.7);border:1px solid #354033;border-radius:8px;cursor:pointer;white-space:nowrap;transition:border-color .16s,background .16s,color .16s}
.lb-btn svg{width:16px;height:16px;flex:none;color:#7e8877;transition:color .16s}
.lb-btn:hover{border-color:rgba(216,185,111,.54);color:#a3ad9c}
.lb-btn:hover svg{color:#a3ad9c}
.lb-btn:focus-visible{outline:1px solid rgba(216,185,111,.36);outline-offset:1px}
@media(max-width:1250px){.lb-tools{gap:9px}.lb-tools .page-size-control label{font-size:12px}}
@media(max-width:760px){.lb-tools{display:grid;grid-template-columns:1fr 1fr;gap:9px;grid-column:1/-1;width:100%;margin-left:0}.lb-btn{justify-content:center;min-height:34px;padding:6px 8px;font-size:12px}}

.lb-modal .hm-dialog{height:min(92vh,800px)}
@media(max-width:760px){.lb-modal .hm-dialog{height:100%}}
.lb-modal .hm-nav{align-items:center;gap:10px}
.lb-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:3px;padding:3px;background:#0a0c0a;border:1px solid #242920;border-radius:10px}
.hm-nav .lb-tabs button{padding:6px 16px;font:600 15px var(--display);letter-spacing:.025em;color:var(--dim);background:transparent;border:1px solid transparent;border-radius:7px}
.hm-nav .lb-tabs button:hover{color:var(--accent-bright);border-color:rgba(216,185,111,.45);background:rgba(216,185,111,.055)}
.hm-nav .lb-tabs button.on{color:#fff5d8;background:linear-gradient(180deg,rgba(216,185,111,.17),rgba(216,185,111,.07));border-color:rgba(216,185,111,.4)}
.lb-sep{align-self:stretch;width:1px;margin:4px 5px;background:#2c3328}

.lb-input{min-width:240px;flex:1 1 240px;max-width:420px;padding:8px 12px;font:inherit;color:var(--text,#f0f0e7);background:rgba(8,11,8,.7);border:1px solid #354033;border-radius:8px}
.lb-input:hover{border-color:rgba(216,185,111,.54)}
.lb-input:focus{outline:1px solid rgba(216,185,111,.36);outline-offset:1px;border-color:rgba(216,185,111,.59)}
.lb-muted{margin:12px 0;color:var(--dim,#9ba391);font-size:13px}

.lb-h{display:flex;align-items:center;gap:14px;margin:24px 0 10px;font:700 22px/1.1 var(--display,inherit);letter-spacing:.02em;color:#fff1c4}
.lb-h::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(216,185,111,.42),transparent)}
.lb-h:first-child{margin-top:16px}
.lb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;align-items:start}
.lb-card,.lb-month,.lb-ev,.lb-tot div{border:1px solid rgba(140,170,120,.18);border-radius:10px;background:linear-gradient(90deg,rgba(120,150,100,.12),rgba(120,150,100,.04))}
.lb-card{min-width:0;padding:10px 14px 6px}
.lb-card-h{display:flex;align-items:center;gap:8px;width:100%;margin:0 0 4px;padding:0 0 6px;font:700 18px/1.25 var(--display,inherit);letter-spacing:.015em;text-align:left;color:var(--accent-bright,#f0d58e);background:none;border:0;border-bottom:1px solid rgba(155,163,145,.14)}
button.lb-card-h{cursor:pointer}
.lb-card-h span{flex:1}
.lb-more{flex:none!important;color:var(--dim,#9ba391);font:600 12px var(--display,inherit);letter-spacing:.04em}
.lb-chev{flex:none;width:7px;height:7px;margin:-3px 3px 0 2px;border:solid var(--dim,#9ba391);border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .18s}
.open>.lb-card-h .lb-chev,.lb-ev[open] .lb-chev{transform:rotate(-135deg);margin-top:3px}
.lb-card-h:hover .lb-chev,.lb-card-h:hover .lb-more{color:var(--accent-bright,#f0d58e);border-color:var(--accent-bright,#f0d58e)}

.lb-list{margin:0;padding:0;list-style:none}
.lb-list li{display:flex;align-items:baseline;gap:10px;padding:6px 8px;margin:0 -8px;border-bottom:1px solid rgba(155,163,145,.1);border-radius:6px;color:var(--cell,#d0d2c5);font-size:14px;transition:background .16s}
.lb-list li:last-child{border-bottom:0}
.lb-list li:hover{background:rgba(216,185,111,.07)}
.lb-list i{width:20px;flex:none;text-align:right;font-style:normal;color:var(--dim,#9ba391);font-variant-numeric:tabular-nums}
.lb-list li.top i{color:var(--accent-bright,#f0d58e);font-weight:700}
.lb-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--cell,#d0d2c5)}
button.lb-n{padding:0;font:inherit;text-align:left;background:none;border:0;cursor:pointer}
button.lb-n:hover{color:#fff5d7;text-decoration:underline}
.lb-list em{flex:none;font-style:normal;font-weight:600;color:#fff5d7;font-variant-numeric:tabular-nums}

.lb-tot{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin:16px 0 6px}
.lb-tot div{padding:10px 13px;color:var(--dim,#9ba391);font-size:13px;font-weight:600}
.lb-tot b{display:block;margin-bottom:2px;font:700 26px/1.1 var(--display,inherit);color:#fff1c4;font-variant-numeric:tabular-nums}
.lb-tot+.lb-muted{margin-top:6px;margin-bottom:16px}

.lb-seg{display:inline-flex;gap:2px;padding:2px;background:#0a0c0a;border:1px solid #242920;border-radius:8px}
.lb-seg button,.lb-modes button{padding:3px 10px;font:600 12px var(--display,inherit);letter-spacing:.04em;color:var(--dim,#9ba391);background:transparent;border:1px solid transparent;border-radius:6px;cursor:pointer;transition:color .16s,background .16s,border-color .16s}
.lb-seg button:hover,.lb-modes button:hover{color:var(--accent-bright,#f0d58e)}
.lb-seg button.on,.lb-modes button.on{color:#fff5d8;background:rgba(216,185,111,.14);border-color:rgba(216,185,111,.4)}
.lb-bar{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin:14px 0 -8px;color:var(--dim,#9ba391);font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.lb-modes{display:flex;flex-wrap:wrap;gap:3px;margin:0 0 4px}
.lb-card-h.static{cursor:default}

.lb-scroll{margin-top:16px;overflow-x:auto;border:1px solid rgba(216,185,111,.28);border-radius:10px;background:rgba(0,0,0,.2)}
.lb-hof{width:100%;min-width:720px;border-collapse:separate;border-spacing:0;table-layout:fixed}
.lb-hof th{padding:11px 12px;text-align:left;font:700 12px var(--display,inherit);letter-spacing:.16em;text-transform:uppercase;color:var(--accent,#d8b96f);background:linear-gradient(180deg,rgba(216,185,111,.16),rgba(216,185,111,.07));border-bottom:1px solid rgba(216,185,111,.35)}
.lb-hof th+th,.lb-hof td+td{border-left:1px solid rgba(155,163,145,.1)}
.lb-hof th:first-child{width:176px}
.lb-hof th:not(:first-child){width:calc((100% - 176px) / var(--n,4))}
.lb-hof td{padding:12px 12px;vertical-align:top;border-bottom:1px solid rgba(155,163,145,.12)}
.lb-hof tr:last-child td{border-bottom:0}
.lb-hof tbody tr:nth-child(even) td{background:rgba(255,255,255,.018)}
.lb-hof td.lb-hm{font:700 18px/1.2 var(--display,inherit);color:#fff1c4;background:rgba(0,0,0,.18)!important}
.lb-hof tr.live td{background:rgba(216,185,111,.1)!important}
.lb-hof tr.live td.lb-hm{color:var(--accent-bright,#f0d58e);box-shadow:inset 3px 0 0 var(--accent,#d8b96f);background:rgba(216,185,111,.16)!important}
.lb-hc{display:flex;align-items:baseline;gap:8px;padding:2px 0;font-size:13px;color:var(--cell,#d0d2c5)}
.lb-hc i{width:14px;flex:none;font-style:normal;text-align:right;color:var(--dim,#9ba391);font-variant-numeric:tabular-nums}
.lb-hc.r1{font-size:15px;padding-bottom:4px}
.lb-hc.r1 i{color:var(--accent-bright,#f0d58e);font-weight:700}
.lb-hc.r1 .lb-n{color:#fff5d7;font-weight:600}
.lb-hc.r2 i,.lb-hc.r3 i{color:#b9bfae}
.lb-hc em{flex:none;font-style:normal;font-weight:600;color:#fff5d7;font-variant-numeric:tabular-nums}
.lb-hc.r2 em,.lb-hc.r3 em{color:#cfd3c4;font-weight:500}

.lb-ev{margin:10px 0 0}
.lb-ev[open]{border-color:rgba(216,185,111,.38)}
.lb-ev summary{display:grid;grid-template-columns:112px minmax(0,1fr) auto 14px;align-items:center;gap:4px 16px;padding:11px 14px;cursor:pointer;list-style:none}
.lb-ev summary.nodate{grid-template-columns:minmax(0,1fr) auto 14px}
.lb-ev summary::-webkit-details-marker{display:none}
.lb-ev summary:hover .lb-evt{color:#fff8e4}
.lb-evd{color:var(--accent,#d8b96f);font:700 14px var(--display,inherit);letter-spacing:.04em;font-variant-numeric:tabular-nums}
.lb-evt{font:700 20px/1.2 var(--display,inherit);color:#fff1c4}
.lb-evb{color:var(--dim,#9ba391);font-size:13px;text-align:right}
.lb-evbody{padding:2px 14px 14px;border-top:1px solid rgba(155,163,145,.12)}
.lb-evtop{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:12px 0 2px}
.lb-link{display:inline-block;padding:4px 14px;color:var(--accent-bright,#f0d58e);font:600 14px var(--display,inherit);letter-spacing:.03em;text-decoration:none;border:1px solid rgba(216,185,111,.4);border-radius:8px}
.lb-link:hover{background:rgba(216,185,111,.12);border-color:rgba(240,213,142,.7)}
.lb-rules{margin:10px 0 0;color:#b9bfae;font-size:13px;line-height:1.5}
.lb-secs{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px;align-items:start;margin-top:12px}
.lb-secs.one{grid-template-columns:minmax(0,560px)}
.lb-sec{min-width:0;padding:8px 12px 6px;border:1px solid rgba(155,163,145,.14);border-radius:8px;background:rgba(0,0,0,.16)}
.lb-sec-h{margin:0 0 4px;padding-bottom:5px;font:700 16px/1.25 var(--display,inherit);letter-spacing:.015em;color:var(--accent-bright,#f0d58e);border-bottom:1px solid rgba(155,163,145,.14)}
.lb-note{margin:6px 0;color:var(--dim,#9ba391);font-size:13px;line-height:1.45}
.lb-ln{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:baseline;gap:8px;padding:3px 6px;margin:0 -6px;border-radius:6px;color:var(--cell,#d0d2c5);font-size:14px}
.lb-ln>span:not(.lb-v){overflow-wrap:anywhere}
.lb-sec.nob .lb-ln{grid-template-columns:minmax(0,1fr) auto}
.lb-ln.hit{background:rgba(216,185,111,.16);color:#fff5d7}
.lb-v{white-space:nowrap;color:#fff5d7;font-weight:600;font-variant-numeric:tabular-nums}
.lb-rk{justify-self:center;align-self:center;display:block;width:20px;height:20px;font:700 12px/18px var(--display,inherit);text-align:center;border:1px solid transparent;border-radius:50%}
.lb-rk.r1{color:#f0d58e;background:rgba(240,213,142,.16);border-color:rgba(240,213,142,.55)}
.lb-rk.r2{color:#d4d8cb;background:rgba(212,216,203,.12);border-color:rgba(212,216,203,.45)}
.lb-rk.r3{color:#d9a070;background:rgba(217,160,112,.14);border-color:rgba(217,160,112,.5)}
.lb-rk.m{width:6px;height:6px;margin:0;border:0;background:rgba(155,163,145,.55)}
.lb-rk.mm{width:6px;height:6px;margin:0;border:0;background:rgba(155,163,145,.3)}
`;

const stack = [];
let sound = null;
const sfx = (kind) => { try { if (sound) sound(kind); } catch { /* sounds are optional */ } };

function createModal(main, accent) {
  const close = el('button', { type: 'button', className: 'hm-close', ariaLabel: 'Close', textContent: '×' });
  const note = el('p', { className: 'hm-note' });
  const nav = el('div', { className: 'hm-nav' });
  const body = el('div', { className: 'hm-body' });
  const title = el('h2', { className: 'hm-title' }, `${main} `, el('span', { textContent: accent }));
  const dialog = el('div', { className: 'hm-dialog', role: 'dialog', ariaModal: 'true' }, close, el('div', { className: 'hm-head' }, title, note), nav, body);
  const root = el('div', { className: 'hm lb-modal', ariaHidden: 'true' }, dialog);
  const m = { root, note, nav, body, returnFocus: null };
  m.open = () => {
    if (root.classList.contains('open')) return;
    sfx('open');
    m.returnFocus = document.activeElement;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    stack.push(m);
    close.focus();
  };
  m.close = (silent) => {
    if (!root.classList.contains('open')) return;
    if (silent !== true) sfx('close');
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    const i = stack.indexOf(m);
    if (i >= 0) stack.splice(i, 1);
    if (!stack.length) document.body.style.overflow = '';
    if (m.returnFocus && m.returnFocus.focus) m.returnFocus.focus();
  };
  close.onclick = () => m.close();
  root.addEventListener('click', (e) => { if (e.target === root) m.close(); });
  document.body.append(root);
  return m;
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && stack.length) stack[stack.length - 1].close();
});

export function initLeaderboard({ before, base = new URL('./', import.meta.url).href, names = {}, onPlayer, sound: playSound } = {}) {
  if (!before || document.querySelector('.lb-btn')) return;
  sound = playSound || null;
  document.head.append(el('style', { textContent: CSS }));

  const cache = new Map();
  const get = (f) => {
    if (!cache.has(f)) cache.set(f, fetch(base + f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
    return cache.get(f);
  };

  const state = { index: null, month: null, data: null, tab: 'players', top: 10, modes: {} };
  const lb = createModal('Server', 'Leaderboard');
  const ev = createModal('Community', 'Events');


  const btn = el('button', { type: 'button', className: 'lb-btn', title: 'Server leaderboard', ariaLabel: 'Open server leaderboard' });
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5.5v1.2A2.8 2.8 0 0 0 8 10M16 6h2.5v1.2A2.8 2.8 0 0 1 16 10M12 13v4M9 20h6M10 17h4"/></svg><span>Leaderboard</span>';
  const tools = el('div', { className: 'lb-tools' });
  before.before(tools);
  tools.append(before, btn);

  const monthSel = el('select', { ariaLabel: 'Month' });
  const tabsBox = el('div', { className: 'lb-tabs' });
  const evBtn = el('button', { type: 'button', textContent: 'Events' });
  lb.nav.append(monthSel, tabsBox);

  const open = (id, name) => { if (!onPlayer) return; stack.slice().forEach((m) => m.close(true)); onPlayer(id, name); };

  const nameCell = (r, who) => (who && onPlayer
    ? el('button', { type: 'button', className: 'lb-n', textContent: r.name, title: r.name, onclick: () => open(r.id, r.name) })
    : el('span', { className: 'lb-n', textContent: r.name, title: r.name }));

  const list = (rows, name, value, who) => el('ol', { className: 'lb-list' }, rows.length
    ? rows.map((r, i) => el('li', { className: i < 3 ? 'top' : '' }, el('i', { textContent: i + 1 }),
      who ? nameCell(r, true) : el('span', { className: 'lb-n', textContent: name(r), title: name(r) }),
      el('em', { textContent: value(r) })))
    : el('li', {}, el('span', { className: 'lb-n', textContent: 'No data yet' })));
  const players = (rows) => list(rows, (r) => r.name, (r) => fmt(r.v), true);
  const factionName = (map) => (r) => (map && map[r.id]) || `Faction #${r.id}`;

  const card = (title, content) => el('section', { className: 'lb-card' }, el('h4', { className: 'lb-card-h' }, el('span', { textContent: title })), content);


  function modeCard(def, data) {
    const modes = def.modes.filter(([k]) => Array.isArray(data[k]));
    if (!modes.length) return null;
    const box = el('section', { className: 'lb-card' });
    const paint = () => {
      const active = modes.find(([k]) => k === state.modes[def.t]) || modes[0];
      const head = el('h4', { className: 'lb-card-h static' }, el('span', { textContent: def.t }));
      const chips = modes.length > 1 ? el('div', { className: 'lb-modes' }, modes.map(([k, n]) =>
        el('button', { type: 'button', textContent: n, className: k === active[0] ? 'on' : '', onclick: () => { if (k === active[0]) return; sfx('table'); state.modes[def.t] = k; paint(); } })))
        : null;
      box.replaceChildren(...[head, chips, players(data[active[0]].slice(0, state.top))].filter(Boolean));
    };
    paint();
    return box;
  }

  async function openLb() {
    lb.open();
    if (!state.index) {
      lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Loading…' }));
      try { state.index = await get('index.json'); } catch { lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Leaderboard is not available yet.' })); return; }
      monthSel.replaceChildren(...state.index.months.map((m) => el('option', { value: m.id, textContent: monthName(m.id) + (m.closed ? '' : ' (in progress)') })));
      state.month = state.index.months[0] || null;
    }
    if (state.tab === 'hall') render(); else load();
  }

  async function load() {
    if (!state.month) { lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'No data yet.' })); return; }
    lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Loading…' }));
    try { state.data = await get(`month-${state.month.id}.json`); } catch { lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Could not load this month.' })); return; }
    render();
  }

  monthSel.onchange = () => {
    sfx('table');
    state.month = state.index.months.find((m) => m.id === monthSel.value);
    load();
  };

  function renderTabs() {
    tabsBox.replaceChildren(...[['players', 'Players'], ['server', 'Server'], ['weapons', 'Weapons'], ['hall', 'Hall of Fame']].map(([k, n]) =>
      el('button', { type: 'button', textContent: n, className: state.tab === k ? 'on' : '', onclick: () => { if (state.tab === k) return; sfx('tab'); state.tab = k; if (k !== 'hall' && (!state.data || state.data.id !== state.month.id)) load(); else render(); } })),
    el('span', { className: 'lb-sep' }), evBtn);
    monthSel.style.visibility = state.tab === 'hall' ? 'hidden' : '';
  }

  function render() {
    renderTabs();
    if (state.tab === 'hall') { lb.note.textContent = 'Top 3 of each month - players with equal values share a place'; lb.body.replaceChildren(...hall()); lb.body.scrollTop = 0; return; }
    const d = state.data;
    if (!d) return;
    const from = Math.max(d.start || d.data_from, (state.index && state.index.since) || 0);
    const to = d.closed && Number.isFinite(d.end) ? d.end - 86400000 : d.data_to;
    lb.note.textContent = `${monthName(d.id)}: data from ${day(from)} to ${day(to)}` + (d.closed ? '' : ' - still counting') + (d.complete ? '' : ' - partial month as tracking started later');
    const t = d.totals, out = [];
    if (state.tab === 'players') {
      out.push(el('div', { className: 'lb-bar' }, 'Show', el('div', { className: 'lb-seg' }, [3, 10].map((n) =>
        el('button', { type: 'button', textContent: `Top ${n}`, className: state.top === n ? 'on' : '', onclick: () => { if (state.top === n) return; sfx('table'); state.top = n; render(); } })))));
      for (const [group, defs] of GROUPS) {
        const cards = defs.map((def) => modeCard(def, d.players)).filter(Boolean);
        if (cards.length) out.push(el('h3', { className: 'lb-h', textContent: group }), el('div', { className: 'lb-grid' }, cards));
      }
    } else if (state.tab === 'server') {
      const named = (r) => r.name || `#${r.id}`;
      out.push(el('div', { className: 'lb-tot' }, TILES.filter(([k]) => t[k] != null)
        .map(([k, n, est]) => el('div', { title: est ? 'Counted once per game, estimated from player records' : '' }, el('b', { textContent: fmt(t[k]) }), n))));
      out.push(el('div', { className: 'lb-grid' },
        card('Maps played', list(d.maps, named, (r) => fmt(r.v))),
        card('Heroes', list(d.heroes, named, (r) => fmt(r.v))),
        card('Units', list(d.units, named, (r) => fmt(r.v))),
        card('Defenders played', list(d.defenders, factionName(names.defenders), (r) => `${fmt(r.kills)} kills`)),
        card('Invasions faced', list(d.invaders, factionName(names.invaders), (r) => `${fmt(r.kills)} kills`))));
    } else {
      out.push(el('div', { className: 'lb-grid' }, [
        ...Object.entries(WEAPONS).map(([k, n]) => card(n, players(d.weapons[k] || []))),
        ...EXTRA_WEAPON_CARDS.filter(([k]) => Array.isArray(d.players[k])).map(([k, n]) => card(n, players(d.players[k].slice(0, 5))))]));
    }
    lb.body.replaceChildren(...out);
    lb.body.scrollTop = 0;
  }


  function hall() {
    const podium = (v) => {
      const rows = (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
      return rows.map((r) => ({ ...r, r: r.r || 1 + rows.filter((o) => o.v > r.v).length }));
    };
    const cell = (v) => {
      const rows = podium(v);
      return el('td', {}, rows.length ? rows.map((r) => el('div', { className: `lb-hc r${Math.min(r.r, 3)}` }, el('i', { textContent: r.r }), nameCell(r, true), el('em', { textContent: fmt(r.v) }))) : '-');
    };
    return [el('div', { className: 'lb-scroll' }, el('table', { className: 'lb-hof', style: `--n:${Object.keys(CHAMPS).length}` },
      el('thead', {}, el('tr', {}, el('th', { textContent: 'Month' }), ...Object.values(CHAMPS).map((n) => el('th', { textContent: n })))),
      el('tbody', {}, state.index.months.map((m) => el('tr', { className: m.closed ? '' : 'live', title: m.closed ? '' : 'Month in progress' },
        el('td', { className: 'lb-hm', textContent: monthName(m.id) }), ...Object.keys(CHAMPS).map((k) => cell(m.champs && m.champs[k])))))))];
  }

  const search = el('input', { type: 'search', className: 'lb-input', placeholder: 'Search a player or an event...', ariaLabel: 'Search events' });
  ev.nav.append(search);
  let evData = null;

  async function openEvents() {
    ev.open();
    if (!evData) {
      ev.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Loading…' }));
      try {
        const raw = await get('events.json');
        evData = { halls: [], events: raw.events.map(normalizeEvent) };
      } catch { ev.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Events are not available yet.' })); return; }
    }
    renderEvents();
    search.focus();
  }

  const NUM = /^(.*?)\s+-\s+(\d[\d\s.,]*[kKmM%]?)$/;
  const RANKS = { p1: ['r1', '1'], p2: ['r2', '2'], p3: ['r3', '3'], m: ['m', ''], mm: ['mm', ''] };

  const lineRow = (l, query, badges) => {
    const hit = query && l.x.toLowerCase().includes(query);
    const num = NUM.exec(l.x), rk = RANKS[l.t];
    return el('div', { className: 'lb-ln' + (hit ? ' hit' : '') },
      rk ? el('b', { className: 'lb-rk ' + rk[0], textContent: rk[1] }) : badges ? el('span') : null,
      el('span', { textContent: num ? num[1] : l.x }),
      num ? el('span', { className: 'lb-v', textContent: num[2] }) : null);
  };

  function sectionsOf(lines) {
    const out = [];
    let cur = { h: null, items: [] };
    for (const l of lines) {
      if (l.t === 'h') { if (cur.h || cur.items.length) out.push(cur); cur = { h: l.x, items: [] }; } else cur.items.push(l);
    }
    if (cur.h || cur.items.length) out.push(cur);
    return out;
  }

  function eventCard(e, query, openNow) {
    const body = el('div', { className: 'lb-evbody' });
    const summary = el('summary', { className: e.dateLabel ? '' : 'nodate' },
      e.dateLabel ? el('span', { className: 'lb-evd', textContent: e.dateLabel }) : null,
      el('span', { className: 'lb-evt', textContent: e.title }),
      el('span', { className: 'lb-evb', textContent: e.by || '' }),
      el('i', { className: 'lb-chev' }));
    summary.addEventListener('click', () => sfx('rank'));
    const card = el('details', { className: 'lb-ev', open: openNow }, summary, body);
    let filled = false;
    const fill = () => {
      if (filled) return;
      filled = true;
      const url = e.video && safeUrl(e.video.url);
      if (url) body.append(el('div', { className: 'lb-evtop' }, el('a', { className: 'lb-link', href: url, target: '_blank', rel: 'noopener noreferrer', textContent: e.video.label })));
      if (e.rules) body.append(el('p', { className: 'lb-rules', textContent: e.rules }));
      const secs = sectionsOf(e.lines);
      body.append(el('div', { className: 'lb-secs' + (secs.length === 1 ? ' one' : '') }, secs.map((s) =>
        (() => {
          const badges = s.items.some((l) => RANKS[l.t]);
          return el('div', { className: 'lb-sec' + (badges ? '' : ' nob') },
            s.h ? el('h4', { className: 'lb-sec-h', textContent: s.h }) : null,
            s.items.map((l) => (l.t === 'n' ? el('p', { className: 'lb-note', textContent: l.x }) : lineRow(l, query, badges))));
        })())));
    };
    if (openNow) fill();
    card.addEventListener('toggle', () => { if (card.open) fill(); });
    return card;
  }

  function renderEvents() {
    const query = search.value.trim().toLowerCase();
    const all = [...evData.halls, ...[...evData.events].sort((a, b) => b.date.localeCompare(a.date))];
    const items = query ? all.filter((e) => [e.title, e.by, e.rules, ...e.lines.map((l) => l.x)].join('\n').toLowerCase().includes(query)) : all;
    let note = 'During certain events, various statistics were tracked and added to the "Hall of Heroes" on Discord';
    if (query) {
      note = `${items.length} matching ${items.length === 1 ? 'entry' : 'entries'}`;
      if (query.length >= 3) {
        const c = { p1: 0, p2: 0, p3: 0 };
        for (const e of items) for (const l of e.lines) if (c[l.t] !== undefined && l.x.toLowerCase().includes(query)) c[l.t]++;
        note += ` - podium finishes: 1st ${c.p1}, 2nd ${c.p2}, 3rd ${c.p3}`;
      }
    }
    ev.note.textContent = note;
    ev.body.replaceChildren(...(items.length ? items.map((e) => eventCard(e, query, Boolean(query) && items.length <= 8)) : [el('p', { className: 'lb-muted', textContent: 'Nothing found.' })]));
  }

  search.addEventListener('input', () => { if (evData) renderEvents(); });

  const syncBtn = () => {
    const input = document.getElementById('search');
    if (!input || !input.offsetHeight) return;
    btn.style.height = btn.style.minHeight = `${input.offsetHeight}px`;
    btn.style.fontSize = getComputedStyle(input).fontSize;
  };
  syncBtn();
  addEventListener('resize', syncBtn);
  btn.onclick = openLb;
  evBtn.onclick = openEvents;
}
