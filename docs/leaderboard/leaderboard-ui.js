const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const TOP = 10;
const FADE_MS = 260;

const GROUPS = [
  ['Combat', '#d98f70', [
    { t: 'Score', modes: [['score', 'Score']] },
    { t: 'Kills', modes: [['kills', 'All'], ['melee', 'Melee'], ['ranged', 'Ranged'], ['cav', 'Cav']] },
    { t: '500-Kill Streaks', modes: [['runs500', 'Streaks']] },
    { t: 'Crowd Event Kills', modes: [['crowd', 'Crowd']] },
    { t: 'Low Tier', modes: [['recruits', 'Low Tier']] },
    { t: 'Headshots', modes: [['headshots', 'Headshots']] }]],
  ['Progress', '#79bfa6', [
    { t: 'Waves', modes: [['waves', 'Waves']] },
    { t: 'Wins', modes: [['wins', 'Wins']] },
    { t: 'Quests', modes: [['quests', 'Quests']] },
    { t: 'Top points', modes: [['points', 'Points']] },
    { t: 'Bosses', modes: [['bosses', 'Bosses']] },
    { t: 'End bosses', modes: [['finals', 'End bosses']] }]],
  ['Loot and activity', '#e0c066', [
    { t: 'Legendary Chests', modes: [['chests', 'Legendary']] },
    { t: 'Lootboxes', modes: [['boxes', 'Lootboxes']] },
    { t: 'Commands', modes: [['commands', 'Commands']] }]],
];
const WEAPONS = { w1h: 'One-handed', w2h: 'Two-handed', pole: 'Polearms', spear: 'Spears', bow: 'Bows', xbow: 'Crossbows', throw: 'Throwing', firearm: 'Firearms', magic: 'Magic', other: 'Other' };
const EXTRA_WEAPON_CARDS = [['shielding', 'Shielding'], ['silver', 'Wizard Buffs']];
const CHAMPS = { score: ['Score', '#f0d58e'], waves: ['Waves', '#79bfa6'], ranged: ['Ranged', '#8eb3d6'], melee: ['Melee', '#d98f70'], quests: ['Quests', '#a3c27c'] };
const TILES = [['games_won', 'Games won', 1], ['maps_played', 'Maps played', 1], ['waves', 'Player waves'], ['kills', 'Bots killed'], ['bosses', 'Bosses slain'], ['finals', 'End bosses'], ['quests', 'Quests done'], ['active_players', 'Active players']];
const TABS = [['server', 'Server'], ['players', 'Players'], ['weapons', 'Weapons'], ['hall', 'Hall of Heroes'], ['events', 'Events']];
const SERVER_COLOR = '#a3c27c';
const WEAPON_COLOR = '#8eb3d6';
const EVENTS_NOTE = 'During certain events, various statistics were tracked and posted on Discord';

const fmt = (n) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
const monthName = (id) => `${MONTHS[+id.slice(5) - 1]} ${id.slice(0, 4)}`;
const day = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`; };
const safeUrl = (u) => (/^https:\/\/www\.youtube\.com\//.test(u || '') ? u : null);

const NAME_FIXES = [
  [/\bGelduin(?:\s+ma)?\s*&\s*Melodia(?![-\w])/gi, 'Gelduin & Melodia'],
  [/\b(?:King\s+)?Alexander\s*&\s*Melodia(?![-\w])/gi, 'King Alexander & Melodia-Patty'],
];
const TITLE_FIXES = [
  [/^(?!Loot\s?Boxes)(.+?)\s+-\s+Loot\s?Boxes$/i, 'Loot Boxes - $1'],
  [/^Loot\s?Boxes(?!\s+Event)/i, 'Loot Boxes Event'],
  [/^1\s+life\s+per\s+game(?!\s+Event)/i, '1 Life per Game Event'],
];
const clean = (s) => String(s ?? '')
  .replace(/\s*\([^()]*\borgani[sz]ers?\b[^()]*\)/gi, '')
  .replace(/\s*\bUTC\b/gi, '')
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu, '')
  .replace(/\(\s*\)/g, '')
  .replace(/\s{2,}/g, ' ')
  .trim();
const tidy = (s) => NAME_FIXES.reduce((t, [re, to]) => t.replace(re, to), clean(s));
const cap = (s) => s.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
const fixTitle = (s) => TITLE_FIXES.reduce((t, [re, to]) => t.replace(re, to), s);
const normalizeEvent = (e) => ({
  ...e,
  title: fixTitle(tidy(e.title)), by: tidy(e.by), dateLabel: tidy(e.dateLabel), rules: cap(tidy(e.rules)),
  video: e.video && { url: e.video.url, label: tidy(e.video.label).replace(/[\s\u2190-\u21FF\u2B00-\u2BFF]+$/, '') || 'Video' },
  lines: (e.lines || []).map((l) => ({ t: l.t, x: l.t === 'h' || l.t === 'n' ? cap(tidy(l.x)) : tidy(l.x) })).filter((l) => l.x),
});

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  for (const k of kids.flat()) if (k != null) e.append(k);
  return e;
}

const CSS = `
.lb-tools{display:flex;align-items:center;justify-content:flex-end;gap:12px;margin-left:auto}
.lb-tools .page-size-control{margin-left:0}
.lb-tools .page-size-control,.lb-tools .page-size-control label{font-size:12px}
.lb-tools .page-size-control select{min-width:76px;font-size:12px}
@media(min-width:761px){.lb-tools .page-size-control select{padding-top:3px!important;padding-bottom:3px!important}}
.lb-btn{display:inline-flex;align-items:center;gap:8px;min-height:37px;padding:8px 14px 8px 11px;font:inherit;color:#888a6c;background:rgba(8,11,8,.7);border:1px solid #354033;border-radius:8px;cursor:pointer;white-space:nowrap;transition:border-color .16s,background .16s,color .16s}
.lb-btn svg{width:16px;height:16px;flex:none;color:#928f6f;transition:color .16s}
.lb-btn:hover{border-color:rgba(216,185,111,.54);color:#b2ad88}
.lb-btn:hover svg{color:#b2ad88}
.lb-btn:focus-visible{outline:1px solid rgba(216,185,111,.36);outline-offset:1px}
@media(max-width:1250px){.lb-tools{gap:9px}}
@media(max-width:760px){.lb-tools{display:grid;grid-template-columns:1fr 1fr;gap:9px;grid-column:1/-1;width:100%;margin-left:0}.lb-btn{justify-content:center;min-height:34px;padding:6px 8px;font-size:12px}}

.lb-modal .hm-dialog{height:min(92vh,800px);transition:transform .22s ease,opacity .22s ease,box-shadow .3s}
@media(max-width:760px){.lb-modal .hm-dialog{height:100%}}
.lb-modal .hm-note:empty{display:none}
.lb-modal .hm-nav{align-items:center;gap:10px}
.hm.lb-modal.leaving{opacity:0!important;pointer-events:none;transition:opacity .26s ease!important}
.hm.lb-modal.leaving .hm-dialog{transform:translateY(6px) scale(.99)}
.lb-modal.hall .hm-dialog{box-shadow:0 28px 80px rgba(0,0,0,.6),0 0 0 1px rgba(230,199,106,.4),0 0 46px rgba(230,199,106,.1)}
.lb-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:3px;padding:3px;background:#0a0c0a;border:1px solid #242920;border-radius:10px}
.hm-nav .lb-tabs button{padding:6px 14px;font:600 15px var(--display);letter-spacing:.025em;white-space:nowrap;color:var(--dim);background:transparent;border:1px solid transparent;border-radius:7px}
.hm-nav .lb-tabs button:hover{color:var(--accent-bright);border-color:rgba(216,185,111,.45);background:rgba(216,185,111,.055)}
.hm-nav .lb-tabs button.on{color:#fff5d8;background:linear-gradient(180deg,rgba(216,185,111,.17),rgba(216,185,111,.07));border-color:rgba(216,185,111,.4)}

.lb-muted{margin:12px 0;color:var(--dim,#9ba391);font-size:13px}

.lb-h{--g:#d8b96f;display:flex;align-items:center;gap:12px;margin:24px 0 10px;font:700 22px/1.1 var(--display,inherit);letter-spacing:.02em;color:#fff1c4}
.lb-h::before{content:"";flex:none;width:8px;height:8px;border-radius:2px;background:var(--g);transform:rotate(45deg)}
.lb-h::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(216,185,111,.42),transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--g) 55%,transparent),transparent)}
.lb-h:first-child{margin-top:16px}
.lb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;align-items:stretch}
.lb-grid.srv{grid-template-columns:repeat(6,minmax(0,1fr))}
.lb-grid.srv>.lb-card{grid-column:span 2}
.lb-grid.srv>.lb-card:nth-child(n+4){grid-column:span 3}
@media(max-width:900px){.lb-grid.srv{grid-template-columns:repeat(2,minmax(0,1fr))}.lb-grid.srv>.lb-card,.lb-grid.srv>.lb-card:nth-child(n+4){grid-column:span 1}.lb-grid.srv>.lb-card:last-child{grid-column:1/-1}}
@media(max-width:560px){.lb-grid.srv{grid-template-columns:minmax(0,1fr)}}
.lb-card,.lb-ev,.lb-tot div{border:1px solid rgba(140,170,120,.18);border-radius:10px;background:linear-gradient(90deg,rgba(120,150,100,.12),rgba(120,150,100,.04))}
.lb-card{--g:#d8b96f;min-width:0;padding:10px 14px 6px;border-top:2px solid rgba(216,185,111,.5);border-top:2px solid color-mix(in srgb,var(--g) 60%,transparent);background:linear-gradient(180deg,rgba(216,185,111,.06),transparent 60%),linear-gradient(90deg,rgba(120,150,100,.12),rgba(120,150,100,.04));background:linear-gradient(180deg,color-mix(in srgb,var(--g) 10%,transparent),transparent 60%),linear-gradient(90deg,rgba(120,150,100,.1),rgba(120,150,100,.04))}
.lb-card-h{display:flex;align-items:center;gap:8px;width:100%;min-height:30px;margin:0 0 4px;padding:0 0 6px;font:700 18px/1.25 var(--display,inherit);letter-spacing:.015em;text-align:left;color:var(--accent-bright,#f0d58e);color:color-mix(in srgb,var(--g) 40%,#f4e4b0);background:none;border:0;border-bottom:1px solid rgba(155,163,145,.14)}
.lb-card-h span{flex:1;min-width:0}
.lb-chev{flex:none;width:7px;height:7px;margin:-3px 3px 0 2px;border:solid var(--dim,#9ba391);border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .18s}
.lb-ev[open] .lb-chev{transform:rotate(-135deg);margin-top:3px}
.lb-ev summary:hover .lb-chev{border-color:var(--accent-bright,#f0d58e)}

.lb-list{margin:0;padding:0;list-style:none}
.lb-list li{display:flex;align-items:baseline;gap:10px;padding:6px 8px;margin:0 -8px;border-bottom:1px solid rgba(155,163,145,.1);border-radius:6px;color:var(--cell,#d0d2c5);font-size:14px;transition:background .16s}
.lb-list li:last-child{border-bottom:0}
.lb-list li:hover{background:rgba(216,185,111,.07)}
.lb-list i{width:20px;flex:none;text-align:right;font-style:normal;color:var(--dim,#9ba391);font-variant-numeric:tabular-nums}
.lb-list li.r1 i{color:#f0d58e;font-weight:700}
.lb-list li.r2 i{color:#d4d8cb;font-weight:700}
.lb-list li.r3 i{color:#d9a070;font-weight:700}
.lb-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--cell,#d0d2c5)}
button.lb-n{padding:0;font:inherit;text-align:left;background:none;border:0;cursor:pointer}
button.lb-n:hover{color:#fff5d7;text-decoration:underline}
.lb-list em{flex:none;font-style:normal;font-weight:600;color:#fff5d7;font-variant-numeric:tabular-nums}

.lb-tot{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:4px 0 12px}
@media(max-width:820px){.lb-tot{grid-template-columns:repeat(2,minmax(0,1fr))}}
.lb-tot div{padding:10px 13px;color:var(--dim,#9ba391);font-size:13px;font-weight:600;border-top:2px solid rgba(163,194,124,.5)}
.lb-tot b{display:block;margin-bottom:2px;font:700 26px/1.1 var(--display,inherit);color:#fff1c4;font-variant-numeric:tabular-nums}

.lb-modes{display:flex;flex:none;gap:2px;margin:0}
.lb-modes button{padding:2px 7px;font:600 11px var(--display,inherit);letter-spacing:.03em;color:var(--dim,#9ba391);background:transparent;border:1px solid transparent;border-radius:6px;cursor:pointer;transition:color .16s,background .16s,border-color .16s}
.lb-modes button:hover{color:var(--accent-bright,#f0d58e)}
.lb-modes button.on{color:#fff5d8;background:rgba(216,185,111,.14);border-color:rgba(216,185,111,.4)}

.lb-crest{display:flex;align-items:center;gap:14px;max-width:560px;margin:4px auto 16px;color:#e6c76a}
.lb-crest::before,.lb-crest::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(230,199,106,.55))}
.lb-crest::after{transform:scaleX(-1)}
.lb-crest svg{width:28px;height:28px;flex:none}
.lb-scroll{overflow-x:auto;border:1px solid rgba(230,199,106,.5);border-radius:12px;background:radial-gradient(90% 60% at 50% 0,rgba(230,199,106,.13),transparent 70%),linear-gradient(180deg,#15120a,#0b0a07);box-shadow:inset 0 0 0 3px rgba(0,0,0,.5),inset 0 0 0 4px rgba(230,199,106,.12)}
.lb-hof{width:100%;min-width:860px;border-collapse:separate;border-spacing:0;table-layout:fixed}
.lb-hof th{padding:12px 12px 10px;text-align:left;font:700 16px var(--display,inherit);letter-spacing:.05em;color:#f0d58e;color:var(--c,#f0d58e);background:linear-gradient(180deg,rgba(230,199,106,.14),rgba(230,199,106,.04));border-bottom:1px solid rgba(230,199,106,.35);box-shadow:inset 0 2px 0 var(--c,#e6c76a)}
.lb-hof th+th,.lb-hof td+td{border-left:1px solid rgba(230,199,106,.1)}
.lb-hof th:first-child{width:176px;color:#e6c76a}
.lb-hof th:not(:first-child){width:calc((100% - 176px) / var(--n,5))}
.lb-hof td{padding:12px 12px;vertical-align:top;border-bottom:1px solid rgba(230,199,106,.1)}
.lb-hof tr:last-child td{border-bottom:0}
.lb-hof tbody tr:nth-child(even) td{background:rgba(255,255,255,.018)}
.lb-hof td.lb-hm{font:700 18px/1.2 var(--display,inherit);color:#fff1c4;background:rgba(0,0,0,.22)!important}
.lb-hof tr.live td{background:rgba(216,185,111,.1)!important}
.lb-hof tr.live td.lb-hm{color:var(--accent-bright,#f0d58e);box-shadow:inset 3px 0 0 var(--accent,#d8b96f);background:rgba(216,185,111,.16)!important}
.lb-none{color:var(--dim,#9ba391)}
.lb-hc{display:flex;align-items:center;gap:8px;padding:3px 0;font-size:13px;color:var(--cell,#d0d2c5)}
.lb-hc .lb-rk{flex:none}
.lb-hc.r1{font-size:15px;padding-bottom:5px}
.lb-hc.r1 .lb-n{color:#fff5d7;font-weight:600}
.lb-hc em{flex:none;font-style:normal;font-weight:600;color:#fff5d7;font-variant-numeric:tabular-nums}
.lb-hc.r2 em,.lb-hc.r3 em{color:#cfd3c4;font-weight:500}

.lb-ev{margin:10px 0 0}
.lb-h+.lb-ev{margin-top:0}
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
.lb-expl{margin:12px 0 0;padding:9px 14px;color:#c4c8b8;font-size:13px;line-height:1.5;background:rgba(216,185,111,.05);border:1px solid rgba(216,185,111,.26);border-left:3px solid var(--accent,#d8b96f);border-radius:8px}
.lb-expl+.lb-expl{margin-top:8px}
.lb-secs{column-gap:10px;margin-top:12px}
.lb-secs.one{max-width:560px}
.lb-sec{break-inside:avoid;-webkit-column-break-inside:avoid;min-width:0;margin:0 0 10px;padding:8px 12px 6px;border:1px solid rgba(155,163,145,.14);border-radius:8px;background:rgba(0,0,0,.16)}
.lb-sec-h{margin:0 0 4px;padding-bottom:5px;font:700 16px/1.25 var(--display,inherit);letter-spacing:.015em;color:var(--accent-bright,#f0d58e);border-bottom:1px solid rgba(155,163,145,.14)}
.lb-note{margin:8px 0 4px;padding:7px 10px;color:#c4c8b8;font-size:12.5px;line-height:1.45;background:rgba(216,185,111,.045);border:1px solid rgba(216,185,111,.22);border-radius:6px}
.lb-ln{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:baseline;gap:8px;padding:3px 6px;margin:0 -6px;border-radius:6px;color:var(--cell,#d0d2c5);font-size:14px}
.lb-ln>span:not(.lb-v){overflow-wrap:anywhere}
.lb-sec.nob .lb-ln{grid-template-columns:minmax(0,1fr) auto}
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
const sfx = (kind) => { try { if (sound) sound(kind); } catch {} };

function createModal(main, accent) {
  const close = el('button', { type: 'button', className: 'hm-close', ariaLabel: 'Close', textContent: '×' });
  const note = el('p', { className: 'hm-note' });
  const nav = el('div', { className: 'hm-nav' });
  const body = el('div', { className: 'hm-body' });
  const title = el('h2', { className: 'hm-title' });
  const dialog = el('div', { className: 'hm-dialog', role: 'dialog', ariaModal: 'true' }, close, el('div', { className: 'hm-head' }, title, note), nav, body);
  const root = el('div', { className: 'hm lb-modal', ariaHidden: 'true' }, dialog);
  const m = { root, note, nav, body, returnFocus: null, leaving: false };
  m.setTitle = (a, b) => title.replaceChildren(`${a} `, el('span', { textContent: b }));
  m.setTitle(main, accent);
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
  m.handoff = () => {
    if (!root.classList.contains('open') || m.leaving) return;
    m.leaving = true;
    root.classList.add('leaving');
    setTimeout(() => {
      root.classList.remove('open', 'leaving');
      root.setAttribute('aria-hidden', 'true');
      const i = stack.indexOf(m);
      if (i >= 0) stack.splice(i, 1);
      m.leaving = false;
      if (!stack.length && !document.querySelector('.pm.open,.hm.open')) {
        document.body.style.overflow = '';
        if (m.returnFocus && m.returnFocus.focus) m.returnFocus.focus();
      }
      m.returnFocus = null;
    }, FADE_MS);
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

  const state = { index: null, month: null, data: null, tab: 'server', modes: {}, failed: false };
  const lb = createModal('Server', 'Leaderboard');

  const btn = el('button', { type: 'button', className: 'lb-btn', title: 'Server leaderboard', ariaLabel: 'Open server leaderboard' });
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5.5v1.2A2.8 2.8 0 0 0 8 10M16 6h2.5v1.2A2.8 2.8 0 0 1 16 10M12 13v4M9 20h6M10 17h4"/></svg><span>Leaderboard</span>';
  const tools = el('div', { className: 'lb-tools' });
  before.before(tools);
  tools.append(before, btn);

  const monthSel = el('select', { ariaLabel: 'Month' });
  const tabsBox = el('div', { className: 'lb-tabs' });
  lb.nav.append(monthSel, tabsBox);

  const openPlayer = (id, name) => {
    if (!onPlayer) return;
    onPlayer(id, name);
    stack.slice().forEach((m) => m.handoff());
  };

  const nameCell = (r, who) => (who && onPlayer
    ? el('button', { type: 'button', className: 'lb-n', textContent: r.name, title: r.name, onclick: () => openPlayer(r.id, r.name) })
    : el('span', { className: 'lb-n', textContent: r.name, title: r.name }));

  const list = (rows, name, value, who) => el('ol', { className: 'lb-list' }, rows.length
    ? rows.map((r, i) => el('li', { className: i < 3 ? `r${i + 1}` : '' }, el('i', { textContent: i + 1 }),
      who ? nameCell(r, true) : el('span', { className: 'lb-n', textContent: name(r), title: name(r) }),
      el('em', { textContent: value(r) })))
    : el('li', {}, el('span', { className: 'lb-n', textContent: 'No data yet' })));
  const players = (rows) => list(rows, (r) => r.name, (r) => fmt(r.v), true);
  const factionName = (map) => (r) => (map && map[r.id]) || `Faction #${r.id}`;

  const card = (title, content, color) => el('section', { className: 'lb-card', style: `--g:${color}` }, el('h4', { className: 'lb-card-h' }, el('span', { textContent: title })), content);

  function modeCard(def, data, color) {
    const modes = def.modes.filter(([k]) => Array.isArray(data[k]));
    if (!modes.length) return null;
    const box = el('section', { className: 'lb-card', style: `--g:${color}` });
    const paint = () => {
      const active = modes.find(([k]) => k === state.modes[def.t]) || modes[0];
      const chips = modes.length > 1 ? el('div', { className: 'lb-modes' }, modes.map(([k, n]) =>
        el('button', { type: 'button', textContent: n, className: k === active[0] ? 'on' : '', onclick: () => { if (k === active[0]) return; sfx('table'); state.modes[def.t] = k; paint(); } })))
        : null;
      box.replaceChildren(el('h4', { className: 'lb-card-h' }, el('span', { textContent: def.t }), chips), players(data[active[0]].slice(0, TOP)));
    };
    paint();
    return box;
  }

  const needsMonth = () => state.tab !== 'hall' && state.tab !== 'events';
  const loading = () => el('p', { className: 'lb-muted', textContent: 'Loading…' });

  async function openLb() {
    lb.open();
    if (!state.index) {
      renderTabs();
      lb.body.replaceChildren(loading());
      try {
        state.index = await get('index.json');
        monthSel.replaceChildren(...state.index.months.map((m) => el('option', { value: m.id, textContent: monthName(m.id) + (m.closed ? '' : ' (in progress)') })));
        state.month = state.index.months[0] || null;
      } catch {
        state.index = { months: [], since: 0 };
        state.failed = true;
      }
    }
    show();
  }

  function show() {
    if (needsMonth() && (!state.month || !state.data || state.data.id !== state.month.id)) { renderTabs(); load(); } else render();
  }

  async function load() {
    if (!state.month) { lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: state.failed ? 'Leaderboard is not available yet.' : 'No data yet.' })); return; }
    lb.body.replaceChildren(loading());
    try { state.data = await get(`month-${state.month.id}.json`); } catch { lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Could not load this month.' })); return; }
    if (needsMonth()) render();
  }

  monthSel.onchange = () => {
    sfx('table');
    state.month = state.index.months.find((m) => m.id === monthSel.value);
    load();
  };

  function renderTabs() {
    tabsBox.replaceChildren(...TABS.map(([k, n]) =>
      el('button', { type: 'button', textContent: n, className: state.tab === k ? 'on' : '', onclick: () => { if (state.tab === k) return; sfx('tab'); state.tab = k; show(); } })));
    monthSel.style.visibility = needsMonth() ? '' : 'hidden';
    lb.root.classList.toggle('hall', state.tab === 'hall');
    if (state.tab === 'events') lb.setTitle('Community', 'Events'); else lb.setTitle('Server', 'Leaderboard');
  }

  function render() {
    renderTabs();
    if (state.tab === 'events') { showEvents(); return; }
    if (state.tab === 'hall') { lb.note.textContent = ''; lb.body.replaceChildren(...hall()); lb.body.scrollTop = 0; return; }
    const d = state.data;
    if (!d) return;
    const from = Math.max(d.start || d.data_from, (state.index && state.index.since) || 0);
    const to = d.closed && Number.isFinite(d.end) ? d.end - 86400000 : d.data_to;
    lb.note.textContent = `${monthName(d.id)}: data from ${day(from)} to ${day(to)}` + (d.closed ? '' : ' - still counting') + (d.complete ? '' : ' - partial month as tracking started later');
    const t = d.totals, out = [];
    if (state.tab === 'players') {
      for (const [group, color, defs] of GROUPS) {
        const cards = defs.map((def) => modeCard(def, d.players, color)).filter(Boolean);
        if (cards.length) out.push(el('h3', { className: 'lb-h', textContent: group, style: `--g:${color}` }), el('div', { className: 'lb-grid' }, cards));
      }
    } else if (state.tab === 'server') {
      const named = (r) => r.name || `#${r.id}`;
      out.push(el('div', { className: 'lb-tot' }, TILES.filter(([k]) => t[k] != null)
        .map(([k, n, est]) => el('div', { title: est ? 'Counted once per game, estimated from player records' : '' }, el('b', { textContent: fmt(t[k]) }), n))));
      out.push(el('div', { className: 'lb-grid srv' },
        card('Maps played', list(d.maps, named, (r) => fmt(r.v)), SERVER_COLOR),
        card('Heroes', list(d.heroes, named, (r) => fmt(r.v)), SERVER_COLOR),
        card('Units', list(d.units, named, (r) => fmt(r.v)), SERVER_COLOR),
        card('Defenders played', list(d.defenders, factionName(names.defenders), (r) => `${fmt(r.kills)} kills`), SERVER_COLOR),
        card('Invasions faced', list(d.invaders, factionName(names.invaders), (r) => `${fmt(r.kills)} kills`), SERVER_COLOR)));
    } else {
      out.push(el('div', { className: 'lb-grid' }, [
        ...Object.entries(WEAPONS).map(([k, n]) => card(n, players(d.weapons[k] || []), WEAPON_COLOR)),
        ...EXTRA_WEAPON_CARDS.filter(([k]) => Array.isArray(d.players[k])).map(([k, n]) => card(n, players(d.players[k].slice(0, 5)), WEAPON_COLOR))]));
    }
    lb.body.replaceChildren(...out);
    lb.body.scrollTop = 0;
  }

  function hall() {
    const months = state.index ? state.index.months : [];
    if (!months.length) return [el('p', { className: 'lb-muted', textContent: 'No data yet.' })];
    const podium = (v) => {
      const rows = (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
      return rows.map((r) => ({ ...r, r: r.r || 1 + rows.filter((o) => o.v > r.v).length }));
    };
    const cell = (v) => {
      const rows = podium(v);
      return el('td', {}, rows.length
        ? rows.map((r) => el('div', { className: `lb-hc r${Math.min(r.r, 3)}` }, el('b', { className: `lb-rk r${Math.min(r.r, 3)}`, textContent: r.r }), nameCell(r, true), el('em', { textContent: fmt(r.v) })))
        : el('span', { className: 'lb-none', textContent: '-' }));
    };
    const crest = el('div', { className: 'lb-crest' });
    crest.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5L3 8z"/><path d="M5 21h14"/></svg>';
    const keys = Object.keys(CHAMPS);
    return [crest, el('div', { className: 'lb-scroll' }, el('table', { className: 'lb-hof', style: `--n:${keys.length}` },
      el('thead', {}, el('tr', {}, el('th', { textContent: 'Month' }), ...keys.map((k) => el('th', { textContent: CHAMPS[k][0], style: `--c:${CHAMPS[k][1]}` })))),
      el('tbody', {}, months.map((m) => el('tr', { className: m.closed ? '' : 'live', title: m.closed ? '' : 'Month in progress' },
        el('td', { className: 'lb-hm', textContent: monthName(m.id) }), ...keys.map((k) => cell(m.champs && m.champs[k])))))))];
  }

  let evData = null;

  async function showEvents() {
    lb.note.textContent = EVENTS_NOTE;
    if (!evData) {
      lb.body.replaceChildren(loading());
      try {
        const raw = await get('events.json');
        evData = raw.events.map(normalizeEvent);
      } catch {
        if (state.tab === 'events') lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Events are not available yet.' }));
        return;
      }
    }
    if (state.tab === 'events') renderEvents();
  }

  const NUM = /^(.*?)\s+-\s+(\d[\d\s.,]*[kKmM%]?)$/;
  const RANKS = { p1: ['r1', '1'], p2: ['r2', '2'], p3: ['r3', '3'], m: ['m', ''], mm: ['mm', ''] };

  const parseVal = (s) => {
    const m = /^([\d\s.,]+)\s*([kKmM])?/.exec(s);
    if (!m) return NaN;
    const n = parseFloat(m[1].replace(/\s/g, '').replace(',', '.'));
    return m[2] ? n * (/k/i.test(m[2]) ? 1e3 : 1e6) : n;
  };

  function ranked(items) {
    const rows = items.filter((l) => l.t !== 'n');
    if (rows.length < 3 || rows.some((l) => RANKS[l.t] || l.t === 'h')) return items;
    const vals = rows.map((l) => { const m = NUM.exec(l.x); return m ? parseVal(m[2]) : NaN; });
    if (vals.some(Number.isNaN) || vals.some((v, i) => i && v > vals[i - 1])) return items;
    let i = 0;
    return items.map((l) => {
      if (l.t === 'n') return l;
      const v = vals[i++], p = 1 + vals.filter((o) => o > v).length;
      return p <= 3 ? { ...l, t: `p${p}` } : l;
    });
  }

  const lineRow = (l, badges) => {
    const num = NUM.exec(l.x), rk = RANKS[l.t];
    return el('div', { className: 'lb-ln' },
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

  const colsFor = (n) => (n <= 3 ? n : n === 4 ? 2 : 3);

  function eventCard(e) {
    const body = el('div', { className: 'lb-evbody' });
    const summary = el('summary', { className: e.dateLabel ? '' : 'nodate' },
      e.dateLabel ? el('span', { className: 'lb-evd', textContent: e.dateLabel }) : null,
      el('span', { className: 'lb-evt', textContent: e.title }),
      el('span', { className: 'lb-evb', textContent: e.by || '' }),
      el('i', { className: 'lb-chev' }));
    summary.addEventListener('click', () => sfx('rank'));
    const card = el('details', { className: 'lb-ev' }, summary, body);
    let filled = false;
    const fill = () => {
      if (filled) return;
      filled = true;
      const url = e.video && safeUrl(e.video.url);
      if (url) body.append(el('div', { className: 'lb-evtop' }, el('a', { className: 'lb-link', href: url, target: '_blank', rel: 'noopener noreferrer', textContent: e.video.label })));
      if (e.rules) body.append(el('p', { className: 'lb-expl', textContent: e.rules }));
      const intro = [], secs = [];
      for (const s of sectionsOf(e.lines)) (!s.h && s.items.length && s.items.every((l) => l.t === 'n') ? intro : secs).push(s);
      for (const s of intro) for (const l of s.items) body.append(el('p', { className: 'lb-expl', textContent: l.x }));
      if (!secs.length) return;
      body.append(el('div', { className: 'lb-secs' + (secs.length === 1 ? ' one' : ''), style: `column-count:${colsFor(secs.length)};column-width:290px` }, secs.map((s) => {
        const items = ranked(s.items);
        const badges = items.some((l) => RANKS[l.t]);
        return el('div', { className: 'lb-sec' + (badges ? '' : ' nob') },
          s.h ? el('h4', { className: 'lb-sec-h', textContent: s.h }) : null,
          items.map((l) => (l.t === 'n' ? el('p', { className: 'lb-note', textContent: l.x }) : lineRow(l, badges))));
      })));
    };
    card.addEventListener('toggle', () => { if (card.open) fill(); });
    return card;
  }

  function renderEvents() {
    const sorted = [...evData].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const groups = [
      ['Weekend Events', sorted.filter((e) => e.series !== 'lotr')],
      ['LOTR Event Series', sorted.filter((e) => e.series === 'lotr')],
    ];
    lb.body.replaceChildren(...groups.flatMap(([name, items]) => [
      el('h3', { className: 'lb-h', textContent: name }),
      ...(items.length ? items.map(eventCard) : [el('p', { className: 'lb-muted', textContent: 'No events yet.' })]),
    ]));
    lb.body.scrollTop = 0;
  }

  const syncTools = () => {
    const input = document.getElementById('search');
    if (!input || !input.offsetHeight) return;
    btn.style.height = btn.style.minHeight = `${input.offsetHeight}px`;
    btn.style.fontSize = getComputedStyle(input).fontSize;
    tools.style.marginRight = '0px';
    if (matchMedia('(max-width:760px)').matches) return;
    const gap = tools.getBoundingClientRect().right - input.getBoundingClientRect().right;
    if (gap > 0.5) tools.style.marginRight = `${gap}px`;
  };
  syncTools();
  requestAnimationFrame(syncTools);
  addEventListener('resize', syncTools);
  if (window.ResizeObserver && tools.parentElement) new ResizeObserver(syncTools).observe(tools.parentElement);
  btn.onclick = openLb;
}
