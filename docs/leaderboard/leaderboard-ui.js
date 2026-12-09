const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const METRICS = { kills: 'Kills', score: 'Score', waves: 'Waves', wins: 'Wins', quests: 'Quests', bosses: 'Bosses', finals: 'End bosses', headshots: 'Headshots', chests: 'Leg chests', points: 'Top points' };
const WEAPONS = { w1h: 'One-handed', w2h: 'Two-handed', pole: 'Polearms', spear: 'Spears', bow: 'Bows', xbow: 'Crossbows', throw: 'Throwing', firearm: 'Firearms', magic: 'Magic', other: 'Other' };
const CHAMPS = { kills: 'Kills', score: 'Score', quests: 'Quests', waves: 'Waves', wins: 'Wins' };
const ICONS = { p1: '🥇', p2: '🥈', p3: '🥉', m: '🏅', mm: '🎖️' };

const fmt = (n) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
const monthName = (id) => `${MONTHS[+id.slice(5) - 1]} ${id.slice(0, 4)}`;
const day = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`; };
const safeUrl = (u) => (/^https:\/\/www\.youtube\.com\//.test(u || '') ? u : null);

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  for (const k of kids.flat()) if (k != null) e.append(k);
  return e;
}

const CSS = `
.lb-btn{display:inline-flex;align-items:center;gap:8px;margin-left:auto;padding:8px 16px;font:600 15px var(--display,inherit);letter-spacing:.03em;color:var(--accent-bright,#f0d58e);background:rgba(216,185,111,.08);border:1px solid rgba(216,185,111,.42);border-radius:999px;cursor:pointer;white-space:nowrap;transition:color .16s,background .16s,border-color .16s}
.lb-btn:hover{background:rgba(216,185,111,.16);border-color:rgba(240,213,142,.7)}
.lb-btn+.page-size-control{margin-left:8px}
.page-size-control{display:inline-flex;align-items:center;gap:5px;margin-left:8px;font-size:12px;line-height:1.2}
.page-size-control select{padding:4px 7px;font:inherit}
@media(max-width:760px){.lb-btn{flex:1 1 100%;justify-content:center;margin-left:0}.lb-btn+.page-size-control,.page-size-control{margin-left:0}}
.lb-nav-end{margin-left:auto}
.hm-nav button.lb-ev-btn{color:var(--accent-bright,#f0d58e);border-color:rgba(216,185,111,.5)}
.lb-input{min-width:240px;flex:1 1 240px;max-width:420px;padding:8px 12px;font:inherit;color:var(--text,#f0f0e7);background:#101510;border:1px solid #30382c;border-radius:9px}
.lb-input:focus{outline:1px solid rgba(216,185,111,.5);border-color:rgba(216,185,111,.58)}
.lb-muted{margin:6px 0;color:var(--dim,#9ba391);font-size:13px}
.lb-tot{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:18px 0 6px}
.lb-tot div{padding:11px 13px;border:1px solid rgba(155,163,145,.16);border-radius:10px;background:rgba(0,0,0,.2);color:var(--dim,#9ba391);font-size:12px;font-weight:600}
.lb-tot b{display:block;margin-bottom:2px;font:700 26px/1.1 var(--display,inherit);color:#fff1c4;font-variant-numeric:tabular-nums}
.lb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:0 28px}
.lb-weapon-grid{gap:12px}
.lb-weapon{min-width:0;padding:10px 12px;border:1px solid rgba(155,163,145,.16);border-radius:10px;background:rgba(0,0,0,.2)}
.lb-weapon .lb-sub{margin:0 0 6px}
.lb-sub{margin:20px 0 4px;color:var(--accent,#d8b96f);font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
.lb-pick{display:flex;align-items:center;gap:6px;margin:5px 0 0}
.lb-pick select{padding:5px 8px;font-size:13px}
.lb-list{margin:0 0 6px;padding:0;list-style:none}
.lb-list li{display:flex;gap:12px;align-items:baseline;padding:7px 8px;margin:0 -8px;border-bottom:1px solid rgba(155,163,145,.1);border-radius:8px;color:var(--text,var(--cell,#d0d2c5));font-family:inherit}
.lb-list li:hover{background:rgba(216,185,111,.07)}
.lb-list i{width:26px;flex:none;text-align:right;font-style:normal;color:var(--dim,#9ba391);font-variant-numeric:tabular-nums}
.lb-list li:nth-child(-n+3) i{color:var(--accent-bright,#f0d58e);font-weight:700}
.lb-list span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lb-list span.lb-click{cursor:pointer}
.lb-list span.lb-click:hover{color:#fff5d7;text-decoration:underline}
.lb-list em{font-style:normal;font-weight:600;color:var(--accent-bright,#f0d58e);font-variant-numeric:tabular-nums}
.lb-scroll{overflow-x:auto}
.lb-hof{width:100%;border-collapse:collapse;font-size:14px}
.lb-hof th,.lb-hof td{padding:9px 10px;text-align:left;vertical-align:top;border-bottom:1px solid rgba(155,163,145,.1)}
.lb-hof th{color:var(--accent,#d8b96f);font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.lb-hof td{color:var(--text,var(--cell,#d0d2c5));font-family:inherit}
.lb-hof small{display:block;color:var(--dim,#9ba391)}
.lb-ev{margin:0 0 10px;border:1px solid rgba(155,163,145,.16);border-radius:11px;background:rgba(0,0,0,.2)}
.lb-ev[open]{border-color:rgba(216,185,111,.34)}
.lb-ev summary{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;padding:11px 14px;cursor:pointer;list-style:none}
.lb-ev summary::-webkit-details-marker{display:none}
.lb-ev summary:hover .lb-evt{color:#fff8e4}
.lb-evd{color:var(--accent,#d8b96f);font-size:12px;font-weight:700;letter-spacing:.1em;min-width:96px}
.lb-evt{font:700 21px/1.2 var(--display,inherit);color:#fff1c4}
.lb-evb{margin-left:auto;color:var(--dim,#9ba391);font-size:13px}
.lb-evbody{padding:0 14px 14px}
.lb-link{display:inline-block;margin:2px 0 4px;padding:5px 14px;color:var(--accent-bright,#f0d58e);font:600 14px var(--display,inherit);letter-spacing:.03em;text-decoration:none;border:1px solid rgba(216,185,111,.4);border-radius:999px}
.lb-link:hover{background:rgba(216,185,111,.12)}
.lb-rules{margin:8px 0 2px;color:#b9bfae;font-size:13px;line-height:1.5}
.lb-ln{display:flex;gap:10px;padding:3px 6px;margin:0 -6px;border-radius:6px;color:var(--text,var(--cell,#d0d2c5));font:inherit;font-size:14px}
.lb-ln.hit{background:rgba(216,185,111,.16);color:#fff5d7}
.lb-ic{flex:none;width:1.7em;text-align:center}
`;

const stack = [];

function createModal(main, accent) {
  const close = el('button', { type: 'button', className: 'hm-close', ariaLabel: 'Close', textContent: '×' });
  const note = el('p', { className: 'hm-note' });
  const nav = el('div', { className: 'hm-nav' });
  const body = el('div', { className: 'hm-body' });
  const title = el('h2', { className: 'hm-title' }, `${main} `, el('span', { textContent: accent }));
  const dialog = el('div', { className: 'hm-dialog', role: 'dialog', ariaModal: 'true' }, close, el('div', { className: 'hm-head' }, title, note), nav, body);
  const root = el('div', { className: 'hm', ariaHidden: 'true' }, dialog);
  const m = { root, note, nav, body, returnFocus: null };
  m.open = () => {
    if (root.classList.contains('open')) return;
    m.returnFocus = document.activeElement;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    stack.push(m);
    close.focus();
  };
  m.close = () => {
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    const i = stack.indexOf(m);
    if (i >= 0) stack.splice(i, 1);
    if (!stack.length) document.body.style.overflow = '';
    if (m.returnFocus && m.returnFocus.focus) m.returnFocus.focus();
  };
  close.onclick = m.close;
  root.addEventListener('click', (e) => { if (e.target === root) m.close(); });
  document.body.append(root);
  return m;
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && stack.length) stack[stack.length - 1].close();
});

export function initLeaderboard({ before, base = new URL('./', import.meta.url).href, names = {}, onPlayer } = {}) {
  if (!before || document.querySelector('.lb-btn')) return;
  document.head.append(el('style', { textContent: CSS }));

  const cache = new Map();
  const get = (f) => {
    if (!cache.has(f)) cache.set(f, fetch(base + f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
    return cache.get(f);
  };

  const state = { index: null, month: null, data: null, tab: 'players', metric: 'kills' };
  const lb = createModal('Server', 'Leaderboard');
  const ev = createModal('Event', 'Achievements');

  const btn = el('button', { type: 'button', className: 'lb-btn', title: 'Server leaderboard', ariaLabel: 'Open server leaderboard' }, 'Leaderboard');
  before.before(btn);

  const monthSel = el('select', { ariaLabel: 'Month' });
  const tabsBox = el('div', { style: 'display:contents' });
  const evBtn = el('button', { type: 'button', className: 'lb-ev-btn lb-nav-end', textContent: 'Event achievements' });
  lb.nav.append(monthSel, tabsBox, evBtn);

  const click = (name) => (onPlayer ? () => { stack.slice().forEach((m) => m.close()); onPlayer(name); } : null);

  const list = (rows, name, value, who) => el('ol', { className: 'lb-list' }, rows.length
    ? rows.map((r, i) => el('li', {}, el('i', { textContent: i + 1 }),
      el('span', { textContent: name(r), title: name(r), className: who && onPlayer ? 'lb-click' : '', onclick: who ? click(r.name) : null }),
      el('em', { textContent: value(r) })))
    : el('li', {}, el('span', { textContent: 'No data yet' })));
  const players = (rows) => list(rows, (r) => r.name, (r) => fmt(r.v), true);
  const factionName = (map) => (r) => (map && map[r.id]) || `Faction #${r.id}`;

  async function openLb() {
    lb.open();
    if (!state.index) {
      lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Loading…' }));
      try { state.index = await get('index.json'); } catch { lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Leaderboard is not available yet.' })); return; }
      monthSel.replaceChildren(...state.index.months.map((m) => el('option', { value: m.id, textContent: monthName(m.id) + (m.closed ? '' : ' (live)') })));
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
    state.month = state.index.months.find((m) => m.id === monthSel.value);
    if (state.tab === 'hall') state.tab = 'players';
    load();
  };

  function renderTabs() {
    tabsBox.replaceChildren(...[['players', 'Players'], ['server', 'Server'], ['weapons', 'Weapons'], ['hall', 'Hall of Fame']].map(([k, n]) =>
      el('button', { type: 'button', textContent: n, className: state.tab === k ? 'on' : '', onclick: () => { state.tab = k; if (k !== 'hall' && !state.data) load(); else render(); } })));
  }

  function render() {
    renderTabs();
    if (state.tab === 'hall') { lb.note.textContent = 'Monthly champions. A finished month is final and never recalculated.'; lb.body.replaceChildren(...hall()); return; }
    const d = state.data;
    if (!d) return;
    const dataTo = d.closed && Number.isFinite(d.end) ? d.end - 86400000 : d.data_to;
    lb.note.textContent = `${monthName(d.id)}: data from ${day(d.data_from)} to ${day(dataTo)}` + (d.closed ? '' : ' - still counting') + (d.complete ? '' : ' - partial month, tracking started later') + '.';
    const t = d.totals, out = [];
    if (state.tab === 'players') {
      const sel = el('select', { onchange: (e) => { state.metric = e.target.value; render(); } }, Object.entries(METRICS).map(([k, n]) => el('option', { value: k, textContent: n, selected: k === state.metric })));
      out.push(el('div', { className: 'lb-pick' }, sel), players(d.players[state.metric] || []));
    } else if (state.tab === 'server') {
      const named = (r) => r.name || `#${r.id}`;
      out.push(el('div', { className: 'lb-tot' }, [['kills', 'Bots killed'], ['waves', 'Waves beaten'], ['wins', 'Wins (player games)'], ['quests', 'Quests done'], ['bosses', 'Bosses slain'], ['finals', 'End bosses'], ['active_players', 'Active players']]
        .map(([k, n]) => el('div', {}, el('b', { textContent: fmt(t[k] || 0) }), n))));
      out.push(el('div', { className: 'lb-grid' },
        el('div', {}, el('h4', { className: 'lb-sub', textContent: 'Maps' }), list(d.maps, named, (r) => fmt(r.v))),
        el('div', {}, el('h4', { className: 'lb-sub', textContent: 'Heroes' }), list(d.heroes, named, (r) => fmt(r.v))),
        el('div', {}, el('h4', { className: 'lb-sub', textContent: 'Units' }), list(d.units, named, (r) => fmt(r.v))),
        el('div', {}, el('h4', { className: 'lb-sub', textContent: 'Defenders played' }), list(d.defenders, factionName(names.defenders), (r) => `${fmt(r.kills)} kills`)),
        el('div', {}, el('h4', { className: 'lb-sub', textContent: 'Invasions faced' }), list(d.invaders, factionName(names.invaders), (r) => `${fmt(r.kills)} kills`))));
    } else {
      out.push(el('div', { className: 'lb-grid lb-weapon-grid' }, Object.entries(WEAPONS).map(([k, n]) => el('div', { className: 'lb-weapon' }, el('h4', { className: 'lb-sub', textContent: n }), players(d.weapons[k] || [])))));
    }
    lb.body.replaceChildren(...out);
  }

  function hall() {
    const idx = state.index;
    const cell = (c) => (c ? el('td', {}, c.name, el('small', { textContent: fmt(c.v) })) : el('td', { textContent: '-' }));
    const out = [];
    if (idx.titles && idx.titles.length) out.push(el('h4', { className: 'lb-sub', textContent: 'Most monthly kill titles' }), list(idx.titles, (r) => r.name, (r) => `${r.n}x`, true));
    out.push(el('h4', { className: 'lb-sub', textContent: 'Month by month' }), el('div', { className: 'lb-scroll' }, el('table', { className: 'lb-hof' },
      el('thead', {}, el('tr', {}, el('th', { textContent: 'Month' }), ...Object.values(CHAMPS).map((n) => el('th', { textContent: n })))),
      el('tbody', {}, ...idx.months.map((m) => el('tr', {}, el('td', {}, monthName(m.id), el('small', { textContent: m.closed ? (m.complete ? 'final' : 'final, partial') : 'live' })), ...Object.keys(CHAMPS).map((k) => cell(m.champs[k]))))))));
    return out;
  }

  const search = el('input', { type: 'search', className: 'lb-input', placeholder: 'Search a player or an event...', ariaLabel: 'Search event achievements' });
  ev.nav.append(search);
  let evData = null;

  async function openEvents() {
    ev.open();
    if (!evData) {
      ev.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Loading…' }));
      try { evData = await get('events.json'); } catch { ev.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Event achievements are not available yet.' })); return; }
    }
    renderEvents();
    search.focus();
  }

  const lineRow = (l, query) => {
    if (l.t === 'h') return el('h4', { className: 'lb-sub', textContent: l.x });
    if (l.t === 'n') return el('p', { className: 'lb-muted', textContent: l.x });
    const hit = query && l.x.toLowerCase().includes(query);
    return el('div', { className: 'lb-ln' + (hit ? ' hit' : '') }, el('span', { className: 'lb-ic', textContent: ICONS[l.t] || '' }), el('span', { textContent: l.x }));
  };

  function eventCard(e, query, open) {
    const body = el('div', { className: 'lb-evbody' });
    const card = el('details', { className: 'lb-ev', open }, el('summary', {},
      el('span', { className: 'lb-evd', textContent: e.dateLabel || 'Hall of Fame' }),
      el('span', { className: 'lb-evt', textContent: e.title }),
      e.by ? el('span', { className: 'lb-evb', textContent: e.by }) : null), body);
    let filled = false;
    const fill = () => {
      if (filled) return;
      filled = true;
      const url = e.video && safeUrl(e.video.url);
      if (url) body.append(el('a', { className: 'lb-link', href: url, target: '_blank', rel: 'noopener noreferrer', textContent: e.video.label }));
      if (e.rules) body.append(el('p', { className: 'lb-rules', textContent: e.rules }));
      body.append(...e.lines.map((l) => lineRow(l, query)));
    };
    if (open) fill();
    card.addEventListener('toggle', () => { if (card.open) fill(); });
    return card;
  }

  function renderEvents() {
    const query = search.value.trim().toLowerCase();
    const all = [...evData.halls, ...[...evData.events].sort((a, b) => b.date.localeCompare(a.date))];
    const items = query ? all.filter((e) => [e.title, e.by, e.rules, ...e.lines.map((l) => l.x)].join('\n').toLowerCase().includes(query)) : all;
    let note = `${evData.events.length} community events. Search a player to see every event they appear in.`;
    if (query) {
      note = `${items.length} matching ${items.length === 1 ? 'entry' : 'entries'}`;
      if (query.length >= 3) {
        const c = { p1: 0, p2: 0, p3: 0 };
        for (const e of items) for (const l of e.lines) if (c[l.t] !== undefined && l.x.toLowerCase().includes(query)) c[l.t]++;
        note += ` - text matches in podium lines: 🥇 ${c.p1}  🥈 ${c.p2}  🥉 ${c.p3}`;
      }
      note += '.';
    }
    ev.note.textContent = note;
    ev.body.replaceChildren(...(items.length ? items.map((e) => eventCard(e, query, Boolean(query) && items.length <= 8)) : [el('p', { className: 'lb-muted', textContent: 'Nothing found.' })]));
  }

  search.addEventListener('input', () => { if (evData) renderEvents(); });
  btn.onclick = openLb;
  evBtn.onclick = openEvents;
}
