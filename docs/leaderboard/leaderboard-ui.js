const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const TOP = 10;
const FIRST_MONTH_ID = '2026-12';
const FADE_MS = 260;
const HALL_SCOPES = [['all', 'All months'], ['3', 'Last 3 months'], ['6', 'Last 6 months'], ['12', 'Last 12 months']];
const SCOPE_DEFAULT = { hall: 'all', events: 'all' };

const GROUPS = [
  ['Combat', '#d98f70', [
    { t: 'Score', modes: [['score', 'Score']] },
    { t: 'Kills', modes: [['kills', 'All'], ['melee', 'Melee'], ['ranged', 'Ranged'], ['cav', 'Cav']] },
    { t: 'Kill Streaks', def: 'runs500', modes: [['runs250', '250'], ['runs500', '500'], ['runs1000', '1000'], ['streak', 'Max']] },
    { t: 'Crowd Event Kills', modes: [['crowd', 'Crowd']] },
    { t: 'Low Tier Kills', modes: [['recruits', 'Low Tier']] },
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
const CHAMPS = { score: ['Score', '#f0d58e'], waves: ['Waves', '#79bfa6'], ranged: ['Ranged Kills', '#8eb3d6'], melee: ['Melee Kills', '#d98f70'], quests: ['Quests', '#a3c27c'] };
const TILES = [['games_won', 'Games won'], ['maps_played', 'Maps played'], ['waves_cleared', 'Waves cleared'], ['kills', 'Bots killed'], ['bosses', 'Bosses slain'], ['finals', 'End bosses'], ['quests', 'Quests done'], ['active_players', 'Active players']];
const TILE_ROW_COLORS = ['#e0c066', '#b9a0e6'];
const TILES_PER_ROW = 4;
const TABS = [['server', 'Server'], ['players', 'Players'], ['weapons', 'Weapons'], ['hall', 'Hall of Heroes'], ['events', 'Events']];
const SERVER_COLOR = '#a3c27c';
const STREAK_FALLBACK_MONTHS = ['2026-12'];
const CUSTOM_FACTION = 99;
const BEATEN_NOTE = 'Maps beaten are counted from 1 January 2027.';
const CUSTOM_COLUMNS = [['started', 'Games started'], ['kills', 'Kills'], ['deaths', 'Deaths'], ['waves', 'Waves beaten'], ['won', 'Games won']];
const WEAPON_SHADES = ['#7cb9cf', '#8eb3d6', '#7f98e2'];
const EVENTS_NOTE = 'During few events, various statistics were tracked and posted on Discord by Melodia.';

const ALL_ID = 'all';
const ALL_MONTH = { id: ALL_ID, closed: true };
const COMPACT_FROM = 10000;
const UNITS = [[1e9, 'B'], [1e6, 'M'], [1e3, 'k']];
let compact = false;

const full = (n) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
const shorten = (v) => (Math.abs(v) >= 100 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ''));
const abbr = (n) => {
  if (Math.abs(n) < COMPACT_FROM) return full(n);
  let i = UNITS.findIndex(([size]) => Math.abs(n) >= size);
  let s = shorten(n / UNITS[i][0]);
  if (Math.abs(+s) >= 1000 && i > 0) { i -= 1; s = shorten(n / UNITS[i][0]); }
  return s + UNITS[i][1];
};
const fmt = (n) => (compact ? abbr(n) : full(n));
const monthFile = (id) => (id === ALL_ID ? 'alltime.json' : `month-${id}.json`);
const day = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const monthName = (id) => (id === ALL_ID ? 'All time' : `${MONTHS[+id.slice(5) - 1]} ${id.slice(0, 4)}`);
const safeUrl = (u) => (/^https:\/\/www\.youtube\.com\//.test(u || '') ? u : null);

const NAME_FIXES = [
  [/\bGelduin(?:\s+ma)?\s*&\s*Melodia(?![-\w])/gi, 'Gelduin & Melodia'],
  [/\b(?:King\s+)?Alexander\s*&\s*Melodia(?![-\w])/gi, 'King Alexander & Melodia-Patty'],
];
const TITLE_BY_ID = {
  '2025-12-21-loot-boxes': 'Loot Boxes - Village',
  '2026-01-17-loot-boxes': 'Loot Boxes - Pyramid',
  '2026-03-07-loot-boxes': 'Loot Boxes - Pyramid',
  '2026-04-04-loot-boxes': 'Loot Boxes - Dark Forest',
  '2026-06-21-loot-boxes': 'Loot Boxes - Bulwark',
  '2026-02-07-1-life-per-game': '1 life per game - Zombies',
  '2026-11-01-darkwood': 'Darkwood - Lootboxes',
};
const clean = (s) => String(s ?? '')
  .replace(/\s*\([^()]*\borgani[sz]ers?\b[^()]*\)/gi, '')
  .replace(/\s*\bUTC\b/gi, '')
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu, '')
  .replace(/\(\s*\)/g, '')
  .replace(/\s{2,}/g, ' ')
  .trim();
const tidy = (s) => NAME_FIXES.reduce((t, [re, to]) => t.replace(re, to), clean(s));
const cap = (s) => s.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
const ACRONYMS = new Set(['LOTR', 'PVP', 'NPC', 'OP', 'UTC', 'HP', 'AI']);
const titleCase = (s) => s.replace(/\b\p{Lu}{2,}\b/gu, (w) => (ACRONYMS.has(w) ? w : w[0] + w.slice(1).toLowerCase()));
const dashes = (s) => s.replace(/\s*[–—]\s*/g, ' - ').replace(/\s-(?=\d)/g, ' - ');
const wordCount = (s) => s.split(/\s+/).filter(Boolean).length;
const lineText = (l) => {
  const x = tidy(l.x);
  if (l.t === 'h') {
    return titleCase(cap(dashes(x))).replace(/^(.{3,60}?)\s-\s(after each boss.*)$/i, (m, a, b) => `${a} (${b.replace(/\s-\s/g, ', ')})`);
  }
  if (l.t === 'n') return cap(x);
  let t = dashes(x);
  if (wordCount(t) >= 8 && /[.!?]$/.test(t)) t = t.replace(/^(.+?)\s-\s(.{1,40}?)\s-\s(.+)$/, '$1 ($2) $3');
  if (wordCount(t) >= 12 && /[.!?]/.test(t)) t = t.replace(/\s-\s/g, ' ').replace(/\)(?=[A-Za-z])/g, ') ');
  return t;
};
const DROP_TEXT = [
  /protect the barrels from the invaders!?\s*(?:[-\u2013\u2014]\s*)?combination of protect the flag pvp and regular invasion\.?/gi,
  /^protect the barrels from the invaders!?\.?$/i,
  /^combination of protect the flag pvp and regular invasion\.?$/i,
];
const dropText = (s) => DROP_TEXT.reduce((t, re) => t.replace(re, '').trim(), s);
const INLINE_ROW = /^[^:]{3,40}:\s*.+?\s-\s\d[\d\s.,]*\s*(?:kills?)?$/i;
const mergeBeloved = (lines) => {
  const b = lines.findIndex((l) => /^beloved traitors\b/i.test(l.x));
  const h = lines.findIndex((l) => l.t === 'h' && /anti.?traitors/i.test(l.x));
  if (b < 0 || h < 0) return lines;
  const out = lines.filter((_, i) => i !== b);
  let at = (b < h ? h - 1 : h) + 1;
  while (at < out.length && out[at].t !== 'h' && out[at].t !== 'n' && !isParagraph(out[at])) at += 1;
  out.splice(at, 0, lines[b]);
  return out;
};
const TEST_DATE = '2026-01-24';
const BY_OVERRIDES = [[/jerusalem.*part-?\s?7/i, 'Gelduin & Melodia'], [/gladiators.*part-?\s?2/i, 'Gelduin & Melodia']];
const mergeLeader = (lines) => {
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    const l = lines[i], n = lines[i + 1];
    if (n && l.t !== 'h' && n.t !== 'h' && !PODIUM.test(n.t) && /^top 1\b[^:]*:$/i.test(l.x)) { out.push({ ...l, x: `${l.x} ${n.x}` }); i += 1; } else out.push(l);
  }
  return out;
};
const withTest = (title, date) => (date === TEST_DATE && /hunger games/i.test(title) && !/\(test\)/i.test(title) ? `${title} (test)` : title);
const normalizeEvent = (e) => {
  const title = withTest(TITLE_BY_ID[e.id] || tidy(e.title), e.date);
  const hunger = /hunger games/i.test(title);
  const lines = (e.lines || []).map((l) => ({ t: l.t, x: dropText(lineText(l)) })).filter((l) => l.x)
    .map((l) => (hunger && l.t !== 'h' && INLINE_ROW.test(l.x) ? { ...l, inline: true } : l));
  return {
    ...e,
    title, by: (BY_OVERRIDES.find(([re]) => re.test(title)) || [null, tidy(e.by)])[1], dateLabel: tidy(e.dateLabel), rules: dropText(cap(tidy(e.rules))),
    video: e.video && { url: e.video.url, label: tidy(e.video.label).replace(/[\s\u2190-\u21FF\u2B00-\u2BFF]+$/, '') || 'Video' },
    lines: mergeBeloved(mergeLeader(lines)),
  };
};
const LOCAL_EVENTS = [{
  id: '2026-12-20-loot-boxes', date: '2026-12-20', dateLabel: '20.12.2026', title: 'Loot Boxes - Present Hunting & Auctions', by: 'Melodia-Patty',
  lines: [
    { t: 'h', x: 'Top Loot Boxes' },
    ...[['Phoenician', 146], ['Alesha', 138], ['Dead_Salzar', 105], ['Clara', 97], ['Capy-baron', 81], ['Trytytka', 68], ['Ret', 66], ['Goy', 62], ['HELIOS', 54], ['Goeser', 52],
      ['mys', 50], ['lowly_peasant', 46], ['Potttasse', 42], ['invisussum', 38], ['Rubuss', 32]].map(([n, v]) => ({ t: 't', x: `${n} - ${v}` })),
    { t: 'h', x: 'Auction winners' },
    ...['lowly_peasant - (Ranged bonus) - 30k (wave 9)', 'invisussum - (Melee bonus) - 33,5k (wave 9)', 'Ret - (Movement speed) - 55k (wave 18)',
      'Elcondor - (Any legendary weapon) - 55k (wave 18)', 'Goeser - (20 troll kicks) - 30k (wave 27)',
      'Ademara - (Become Gondolin taxes collector - everyone automatically pays you 10% to 25% of their earnings to the end of the game) - 140k (wave 27)'].map((x) => ({ t: 't', x })),
  ],
}, {
  id: '2026-12-12-gamblers', date: '2026-12-12', dateLabel: '12.12.2026', title: 'Gamblers - 1 life per game challenge', by: 'Melodia-Patty',
  rules: 'Once you die you are dead forever! You have only one life entire game',
  lines: [{ t: 'h', x: 'Survivors' }, ...['Palm', 'Alesha', 'Phoenician', 'Ingvar', 'Capy-Baron', 'Dead_Salzar', 'Cheddar', 'Pexy_Sepsi', 'guts', 'Helios', 'Melodia-Patty'].map((x) => ({ t: 't', x }))],
}];

const ROW = /^(.+?)\s*[-:]\s*(\d[\d\s.,]*[kKmM%]?)(?:\s+(points?|ponts|kills?|times|loot\s?boxes?))?(?:\s*-?\s*\(([^()]+)\))?$/i;
const KILLS_DEATHS = /^(.+?)\s*-\s*kills:\s*(\d[\d\s.,]*),\s*deaths:\s*(\d+)$/i;
const PAREN = /^(.+?)\s*\((~?\d[\d.,]*%?)\)$/;
const PODIUM = /^p[123]$/;

const parseVal = (s) => {
  const m = /^~?([\d\s.,]+)\s*([kKmM])?/.exec(s);
  if (!m) return NaN;
  const n = parseFloat(m[1].replace(/\s/g, '').replace(',', '.'));
  return m[2] ? n * (/k/i.test(m[2]) ? 1e3 : 1e6) : n;
};

const unitOf = (u, n) => {
  const one = parseVal(n) === 1;
  if (/^po/i.test(u)) return one ? 'point' : 'points';
  if (/^kill/i.test(u)) return one ? 'kill' : 'kills';
  if (/^loot/i.test(u)) return one ? 'loot box' : 'loot boxes';
  return 'times';
};

function parseRow(text) {
  let x = text, rank = null;
  const pre = /^(\d+)\)\s*/.exec(x);
  if (pre) { rank = +pre[1]; x = x.slice(pre[0].length); }
  const kd = KILLS_DEATHS.exec(x);
  if (kd) return { name: kd[1].trim(), val: kd[2].trim(), num: parseVal(kd[2]), pct: `${kd[3]} ${+kd[3] === 1 ? 'death' : 'deaths'}`, rank };
  const m = ROW.exec(x) || PAREN.exec(x);
  if (!m) return { name: x, rank };
  const num = m[2].trim();
  return { name: m[1].trim(), val: m[3] ? `${num} ${unitOf(m[3], num)}` : num, num: parseVal(num), pct: m[4] || null, rank };
}

const isSentence = (l) => l.t === 't' && l.x.split(/\s+/).length >= 9 && !/ - |:/.test(l.x);
const isParagraph = (l) => l.t !== 'h' && !PODIUM.test(l.t) && wordCount(l.x) >= 12 && /[.!?]/.test(l.x) && !/^\d+\)/.test(l.x);

function blocksOf(lines) {
  const out = [];
  let cur = null;
  const flush = () => { if (cur && (cur.h || cur.note || cur.items.length)) out.push({ sec: cur }); cur = null; };
  const empty = () => cur && cur.h && !cur.items.length && !cur.note;
  for (const l of lines) {
    if (l.t === 'h' && /^after (each )?boss\b/i.test(l.x)) { flush(); out.push({ n: l.x }); continue; }
    if (l.t === 'h') { flush(); cur = { h: l.x, note: null, items: [] }; continue; }
    if (isParagraph(l)) {
      if (empty()) cur.note = l.x; else { flush(); out.push({ n: l.x }); }
      continue;
    }
    if (l.t === 'n' || (isSentence(l) && empty())) {
      if (empty()) cur.note = l.x; else { flush(); out.push({ n: l.x }); }
      continue;
    }
    if (!cur) cur = { h: null, note: null, items: [] };
    if (l.t === 'p1' && cur.items.length && !cur.items.some((r) => PODIUM.test(r.t))) { flush(); cur = { h: null, note: null, items: [] }; }
    cur.items.push(l);
  }
  flush();
  return out;
}

function layoutRows(items, heading) {
  const rows = items.map((l) => ({ t: l.t, x: l.x, inline: !!l.inline, ...(l.inline ? { name: l.x, rank: null } : parseRow(l.x)) }));
  const podium = rows.some((r) => PODIUM.test(r.t));
  const podiumValued = podium && rows.filter((r) => PODIUM.test(r.t)).every((r) => r.num !== undefined);
  let run = [0, 0];
  if (!podium) {
    for (let a = 0; a < rows.length; a++) {
      let b = a;
      while (b < rows.length && rows[b].num !== undefined && (b === a || rows[b].num <= rows[b - 1].num)) b++;
      if (b - a > run[1] - run[0]) run = [a, b];
    }
  }
  const monotone = run[1] - run[0] >= 3;
  const top = !podium && !monotone && /\btop\b/i.test(heading || '') && rows.length >= 3 && rows.every((r) => !/[,:]/.test(r.x) || r.x.startsWith('>'));
  const noRank = /\bauctions?\b/i.test(heading || '');
  const rankable = (r, i) => {
    if (noRank) return false;
    if (podium) return PODIUM.test(r.t) || (podiumValued ? r.num !== undefined && !r.x.startsWith('>') && !r.name.includes(':') : /^mm?$/.test(r.t) && !/[:>]| - /.test(r.x));
    if (monotone) return i >= run[0] && i < run[1];
    return top && !r.x.startsWith('>');
  };
  const detail = (r) => {
    if (r.num !== undefined || !r.name.includes(' - ') || r.x.startsWith('>')) return r;
    const k = r.name.indexOf(' - ');
    return { ...r, name: r.name.slice(0, k), val: r.name.slice(k + 3), sub: true };
  };
  let pos = 0;
  return rows.map((r, i) => {
    if (!rankable(r, i)) {
      if (r.inline || (r.num === undefined && !r.val && !r.x.startsWith('>') && /^[^:]{3,60}:\s*\S/.test(r.x))) return { ...r, name: r.x, val: undefined, pct: null, kind: 'plain' };
      const dot = { ...detail(r), kind: 'dot' };
      const win = noRank && /^(.+?)\s-\s(\(.+\))$/.exec(dot.name);
      if (win) { dot.who = win[1]; dot.what = win[2]; }
      return dot;
    }
    pos += 1;
    let rank = r.rank;
    if (rank == null) {
      if (PODIUM.test(r.t)) rank = +r.t[1];
      else if (monotone) rank = 1 + rows.slice(run[0], run[1]).filter((o) => o.num > r.num).length;
      else rank = pos;
    }
    return { ...detail(r), kind: 'rank', rank };
  });
}

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  for (const k of kids.flat()) if (k != null) e.append(k);
  return e;
}

const CSS = `
.lb-tools{display:flex;align-items:center;justify-content:flex-start;gap:12px;margin-left:auto}
.lb-tools .page-size-control{flex:none;margin-left:auto}
.lb-tools .page-size-control select{min-width:76px}
@media(min-width:1051px){.search-wrap{flex-basis:min(300px,32%);min-width:0}}
.lb-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:34px;padding:6px 16px 6px 12px;font:600 13px var(--display,inherit);letter-spacing:.02em;color:#888a6c;background:rgba(8,11,8,.7);border:1px solid #354033;border-radius:8px;cursor:pointer;white-space:nowrap;transition:border-color .16s,background .16s,color .16s}
.lb-btn svg{width:16px;height:16px;flex:none;color:#928f6f;transition:color .16s}
.lb-btn:hover{border-color:rgba(216,185,111,.54);color:#b2ad88}
.lb-btn:hover svg{color:#b2ad88}
.lb-btn:focus-visible{outline:1px solid rgba(216,185,111,.36);outline-offset:1px}
@media(max-width:1250px){.lb-tools{gap:9px}}
@media(max-width:760px){.lb-tools{display:grid;grid-template-columns:1fr 1fr;gap:9px;grid-column:1/-1;width:100%;margin-left:0}.lb-btn{justify-content:center;min-height:34px;padding:6px 8px;font-size:12px}}

.lb-modal .hm-dialog{height:min(92vh,800px);transition:transform .22s ease,opacity .22s ease,box-shadow .3s}
@media(max-width:760px){.lb-modal .hm-dialog{height:100%}}
.lb-modal .hm-nav{align-items:center;gap:10px}
.lb-modal .hm-nav>select{--w:calc((100% - 36px) / 4);flex:0 0 var(--w);width:var(--w);min-width:210px;max-width:var(--w);font-size:14px;padding-right:30px}
@media(max-width:820px){.lb-modal .hm-nav>select{--w:calc((100% - 12px) / 2)}}
.hm.lb-modal.leaving{opacity:0!important;pointer-events:none;transition:opacity .26s ease!important}
.hm.lb-modal.leaving .hm-dialog{transform:translateY(6px) scale(.99)}
.lb-modal.hall .hm-dialog{box-shadow:0 28px 80px rgba(0,0,0,.6),0 0 0 1px rgba(230,199,106,.4),0 0 46px rgba(230,199,106,.1)}
.lb-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:3px;padding:3px;background:#0a0c0a;border:1px solid #242920;border-radius:10px}
.lb-modal select[hidden]{display:none}
.lb-modal select:disabled{opacity:1;color:var(--dim,#9ba391);cursor:default}
.hm-nav .lb-tabs button{padding:6px 14px;font:600 15px var(--display);letter-spacing:.025em;white-space:nowrap;color:var(--dim);background:transparent;border:1px solid transparent;border-radius:7px}
.hm-nav .lb-tabs button:hover{color:var(--accent-bright);border-color:rgba(216,185,111,.5)!important;background:rgba(216,185,111,.055)}
.hm-nav .lb-tabs button.on,.hm-nav .lb-tabs button.on:hover{color:#fff5d8;background:linear-gradient(180deg,rgba(216,185,111,.17),rgba(216,185,111,.07));border-color:rgba(216,185,111,.45)!important}

.website-status.has-music{display:inline-flex;align-items:center;gap:6px}
.lb-music{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;color:#86836a;background:none;border:0;border-radius:4px;cursor:pointer;transition:color .2s,filter .2s}
.lb-music svg{width:14px;height:14px;color:inherit}
.lb-music:hover{color:#b2ad88}
.lb-music.on,.lb-music.on:hover{color:#ffeaa0;filter:drop-shadow(0 0 5px rgba(255,224,138,.8))}
.lb-music:focus-visible{outline:1px solid rgba(216,185,111,.36);outline-offset:1px}
.lb-grp{margin:0 0 14px}
.lb-grp>summary.lb-h{margin:20px 0 10px;cursor:pointer;list-style:none;user-select:none}
.lb-grp:first-child>summary.lb-h{margin-top:16px}
.lb-grp>summary.lb-h::-webkit-details-marker{display:none}
.lb-grp>summary.lb-h::after{content:none}
.lb-grp>summary.lb-h:hover{color:#fff8e4}
.lb-ruler{flex:1;height:1px;background:linear-gradient(90deg,rgba(216,185,111,.42),transparent)}
.lb-h small{flex:none;padding:2px 9px;color:var(--dim,#9ba391);font:600 12px var(--display,inherit);letter-spacing:.03em;border:1px solid rgba(155,163,145,.25);border-radius:999px}
.lb-grp[open]>summary .lb-chev{transform:rotate(-135deg);margin-top:3px}
.lb-grp>summary:hover .lb-chev{border-color:var(--accent-bright,#f0d58e)}
.lb-grpbody>.lb-ev:first-child{margin-top:0}
.lb-muted{margin:12px 0;color:var(--dim,#9ba391);font-size:13px}

.lb-h{--g:#d8b96f;display:flex;align-items:center;gap:12px;margin:24px 0 10px;font:700 22px/1.1 var(--display,inherit);letter-spacing:.02em;color:#fff1c4}
.lb-h::before{content:"";flex:none;width:8px;height:8px;border-radius:2px;background:var(--g);transform:rotate(45deg)}
.lb-h::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(216,185,111,.42),transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--g) 55%,transparent),transparent)}
.lb-h:first-child{margin-top:16px}
.lb-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch}
@media(max-width:900px){.lb-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.lb-grid{grid-template-columns:minmax(0,1fr)}}
.lb-grid.five{grid-template-columns:repeat(6,minmax(0,1fr))}
.lb-grid.five>.lb-card{grid-column:span 2}
.lb-grid.five>.lb-card:nth-child(n+4){grid-column:span 3}
@media(max-width:900px){.lb-grid.five{grid-template-columns:repeat(2,minmax(0,1fr))}.lb-grid.five>.lb-card,.lb-grid.five>.lb-card:nth-child(n+4){grid-column:span 1}.lb-grid.five>.lb-card:last-child{grid-column:1/-1}}
@media(max-width:560px){.lb-grid.five{grid-template-columns:minmax(0,1fr)}}
.lb-card,.lb-ev,.lb-tot div{border:1px solid rgba(140,170,120,.18);border-radius:10px;background:linear-gradient(90deg,rgba(120,150,100,.12),rgba(120,150,100,.04))}
.lb-card{--g:#d8b96f;display:flex;flex-direction:column;min-width:0;padding:10px 14px 8px}
.lb-card.acc{border-top:2px solid rgba(216,185,111,.5);border-top:2px solid color-mix(in srgb,var(--g) 60%,transparent);background:linear-gradient(180deg,rgba(216,185,111,.06),transparent 60%),linear-gradient(90deg,rgba(120,150,100,.12),rgba(120,150,100,.04));background:linear-gradient(180deg,color-mix(in srgb,var(--g) 10%,transparent),transparent 60%),linear-gradient(90deg,rgba(120,150,100,.1),rgba(120,150,100,.04))}
.lb-card-x{flex:none;font:600 12px/1 var(--display,inherit);letter-spacing:.03em;color:var(--dim,#9ba391);opacity:.62}
.lb-card-h{display:flex;align-items:center;gap:8px;width:100%;min-height:30px;margin:0 0 4px;padding:0 0 6px;font:700 18px/1.25 var(--display,inherit);letter-spacing:.015em;text-align:left;color:var(--accent-bright,#f0d58e);color:color-mix(in srgb,var(--g) 40%,#f4e4b0);background:none;border:0;border-bottom:1px solid rgba(155,163,145,.14)}
.lb-card-h span{flex:1;min-width:0}
.lb-chev{flex:none;width:7px;height:7px;margin:-3px 3px 0 2px;border:solid var(--dim,#9ba391);border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .18s}
.lb-ev[open] .lb-chev{transform:rotate(-135deg);margin-top:3px}
.lb-ev summary:hover .lb-chev{border-color:var(--accent-bright,#f0d58e)}

.lb-list{margin:0;padding:0;list-style:none}
.lb-list li{display:flex;align-items:baseline;gap:10px;padding:6px 8px;margin:0 -8px;border-bottom:1px solid rgba(155,163,145,.16);border-radius:6px;color:var(--cell,#d0d2c5);font-size:14px;transition:background .16s}
.lb-list li:last-child{border-bottom:0}
.lb-list li:hover{background:rgba(216,185,111,.07)}
.lb-card-h .lb-card-t{flex:0 1 auto;min-width:0;padding:0;font:inherit;letter-spacing:inherit;color:inherit;text-align:left;background:none;border:0;cursor:pointer;transition:color .16s}
.lb-card-h .lb-card-t:hover,.lb-card-h .lb-card-t:focus-visible{color:#fff5d7;text-decoration:underline;text-underline-offset:4px}
.lb-card-h .lb-card-t.plain{flex:0 1 auto;margin-right:auto}
.lb-card-h .lb-card-t.plain:hover,.lb-card-h .lb-card-t.plain:focus-visible{color:#fff5d7;text-decoration-line:underline;text-decoration-style:dotted;text-decoration-color:rgba(216,185,111,.7);text-underline-offset:5px}
.lb-modal.lb-page .hm-dialog{height:auto;max-height:min(88vh,720px);width:min(94vw,500px)}
.lb-modal.lb-page .hm-nav{display:none}
.lb-pager{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:12px;color:var(--dim,#9ba391);font-size:13px;font-variant-numeric:tabular-nums}
.lb-pg{width:32px;height:32px;font:700 18px/1 var(--display,inherit);color:var(--accent,#d8b96f);background:rgba(216,185,111,.08);border:1px solid rgba(216,185,111,.24);border-radius:6px;cursor:pointer;transition:background .16s,color .16s}
.lb-pg:hover:not(:disabled){color:#fff5d7;background:rgba(216,185,111,.18)}
.lb-pg:disabled{opacity:.35;cursor:default}
.lb-list i{width:20px;flex:none;text-align:right;font-style:normal;color:var(--dim,#9ba391);font-variant-numeric:tabular-nums}
.lb-list li.r1 i{color:#f0d58e;font-weight:700}
.lb-list li.r2 i{color:#d4d8cb;font-weight:700}
.lb-list li.r3 i{color:#d9a070;font-weight:700}
.lb-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--cell,#d0d2c5)}
button.lb-n{padding:0;font:inherit;text-align:left;background:none;border:0;cursor:pointer}
button.lb-n:hover{color:#fff5d7;text-decoration:underline}
button.lb-open::after{content:"›";display:inline-block;margin-left:7px;color:var(--accent,#d8b96f);font-weight:700;text-decoration:none}
.lb-modal.lb-custom .hm-dialog{height:auto;max-height:min(88vh,680px);width:min(94vw,820px)}
.lb-modal.lb-custom .hm-nav{display:none}
.lb-ctw{margin-top:12px;overflow-x:auto}
.lb-ct{min-width:640px}
.lb-cr{display:grid;grid-template-columns:minmax(150px,1.6fr) repeat(5,minmax(80px,1fr));align-items:center;padding:9px 10px;border-bottom:1px solid rgba(155,163,145,.14);border-radius:6px;transition:background .16s}
.lb-cr:last-child{border-bottom:0}
.lb-cr.lb-ch{padding:8px 10px;border-bottom:1px solid rgba(155,163,145,.24);border-radius:0}
.lb-cr:not(.lb-ch):hover{background:rgba(216,185,111,.07)}
.lb-cr span{text-align:right;color:#fff5d7;font-weight:600;font-size:14px;font-variant-numeric:tabular-nums}
.lb-cr span:first-child{text-align:left;color:var(--cell,#d0d2c5);font-weight:400}
.lb-cr.lb-ch span{font:700 11px/1.2 var(--display,inherit);letter-spacing:.1em;text-transform:uppercase;color:var(--dim,#9ba391);white-space:nowrap}
.lb-cr span i{display:inline-block;width:22px;color:var(--dim,#9ba391);font-style:normal;font-size:12px}
.lb-list em{flex:none;font-style:normal;font-weight:600;color:#fff5d7;font-variant-numeric:tabular-nums}
.lb-list em.tip{position:relative;cursor:default}
.lb-list em.tip::after{content:attr(data-tip);position:absolute;right:0;bottom:calc(100% + 6px);z-index:20;padding:4px 9px;white-space:nowrap;font:600 12px var(--display,inherit);letter-spacing:.02em;color:#f3ead0;background:#0c0f0a;border:1px solid rgba(216,185,111,.4);border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.5);opacity:0;pointer-events:none;transform:translateY(2px);transition:opacity .14s,transform .14s}
.lb-list em.tip:hover::after{opacity:1;transform:none}

.lb-tot{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:4px 0 12px}
@media(max-width:820px){.lb-tot{grid-template-columns:repeat(2,minmax(0,1fr))}}
.lb-tot div{--t:#e0c066;display:flex;flex-direction:column;gap:4px;padding:12px 16px 13px;background:linear-gradient(90deg,rgba(120,150,100,.12),rgba(120,150,100,.04));background:linear-gradient(180deg,color-mix(in srgb,var(--t) 21%,transparent),transparent 80%),linear-gradient(90deg,rgba(120,150,100,.08),rgba(120,150,100,.03))}
.lb-tot span{order:-1;color:var(--dim,#9ba391);font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.lb-tot span::before{content:"";display:inline-block;width:6px;height:6px;margin-right:8px;border-radius:50%;background:var(--t);vertical-align:1px}
.lb-tot b{font:700 28px/1.1 var(--display,inherit);color:#fff1c4;color:color-mix(in srgb,var(--t) 28%,#fff1c4);font-variant-numeric:tabular-nums}
.lb-grid.wp{grid-template-columns:repeat(4,minmax(0,1fr))}
@media(max-width:1100px){.lb-grid.wp{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:800px){.lb-grid.wp{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.lb-grid.wp{grid-template-columns:minmax(0,1fr)}}
.lb-grid.wp .lb-card{padding:10px 12px 8px;border-color:color-mix(in srgb,var(--g) 26%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--g) 16%,transparent),rgba(70,84,100,.04))}
.lb-grid.wp .lb-card-h{font-size:16px;font-weight:600;color:color-mix(in srgb,var(--g) 55%,#a9b3ba);border-bottom-color:color-mix(in srgb,var(--g) 26%,transparent)}
.lb-grid.wp .lb-list li{padding:5px 6px;margin:0 -6px}
.lb-grid.wp .lb-list li:hover{background:color-mix(in srgb,var(--g) 15%,transparent)}

.lb-mrow{display:flex;align-items:center;justify-content:space-between;gap:10px}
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
.lb-hof th:first-child{width:140px;color:#e6c76a}
.lb-hof th:not(:first-child){width:calc((100% - 140px) / var(--n,5))}
.lb-hof td{padding:12px 10px;vertical-align:top;border-bottom:1px solid rgba(230,199,106,.1)}
.lb-hof tr:last-child td{border-bottom:0}
.lb-hof tbody tr:nth-child(even) td{background:rgba(255,255,255,.018)}
.lb-hof td.lb-hm{font:700 15px/1.2 var(--display,inherit);color:#fff1c4;background:rgba(0,0,0,.22)!important}
.lb-hof tr.live td{background:rgba(216,185,111,.1)!important}
.lb-hof tr.live td.lb-hm{color:var(--accent-bright,#f0d58e);box-shadow:inset 3px 0 0 var(--accent,#d8b96f);background:rgba(216,185,111,.16)!important}
.lb-hm small{display:block;margin-top:4px;font:600 11px var(--display,inherit);letter-spacing:.04em;color:var(--dim,#9ba391)}
.lb-none{color:var(--dim,#9ba391)}
.lb-hc{display:flex;align-items:center;gap:8px;padding:3px 0;font-size:14px;color:var(--cell,#d0d2c5)}
.lb-hc .lb-rk{flex:none}
.lb-hc em{flex:none;font-style:normal;font-size:13px;font-weight:600;color:#fff5d7;font-variant-numeric:tabular-nums}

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
.lb-note{margin:8px 0 6px;padding:7px 10px;color:#c4c8b8;font-size:12.5px;line-height:1.45;background:rgba(216,185,111,.045);border:1px solid rgba(216,185,111,.22);border-radius:6px}
.lb-ln.dim{color:var(--dim,#9ba391);font-size:13px}
.lb-ln.plain{grid-template-columns:minmax(0,1fr)}
.lb-ln{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:baseline;gap:8px;padding:3px 6px;margin:0 -6px;border-radius:6px;color:var(--cell,#d0d2c5);font-size:14px}
.lb-ln>span:not(.lb-v){overflow-wrap:anywhere}
.lb-who{font-weight:600;color:#f1efdc}
.lb-v{white-space:nowrap;color:#fff5d7;font-weight:600;font-variant-numeric:tabular-nums}
.lb-v small{margin-left:6px;color:var(--dim,#9ba391);font-size:11px;font-weight:400}
.lb-v.sub{max-width:11em;white-space:normal;text-align:right;color:var(--dim,#9ba391);font-size:12px;font-weight:400}
.lb-rk{justify-self:center;align-self:center;display:block;width:20px;height:20px;font:700 12px/18px var(--display,inherit);text-align:center;border:1px solid transparent;border-radius:50%}
.lb-rk.r1{color:#f0d58e;background:rgba(240,213,142,.16);border-color:rgba(240,213,142,.55)}
.lb-rk.r2{color:#d4d8cb;background:rgba(212,216,203,.12);border-color:rgba(212,216,203,.45)}
.lb-rk.r3{color:#d9a070;background:rgba(217,160,112,.14);border-color:rgba(217,160,112,.5)}
.lb-rk.n{border:0;color:var(--dim,#9ba391);font-weight:600;font-size:12px}
.lb-rk.m{width:5px;height:5px;margin:0;border:0;background:rgba(155,163,145,.45)}
`;

const stack = [];
let sound = null;
const LIST_PREVIEW = 10;
const WEAPON_PREVIEW = 5;
const sfx = (kind) => { try { if (sound) sound(kind); } catch {} };

function createModal(main, accent) {
  const close = el('button', { type: 'button', className: 'hm-close', ariaLabel: 'Close', textContent: '×' });
  const nav = el('div', { className: 'hm-nav' });
  const body = el('div', { className: 'hm-body' });
  const title = el('h2', { className: 'hm-title' });
  const dialog = el('div', { className: 'hm-dialog', role: 'dialog', ariaModal: 'true' }, close, el('div', { className: 'hm-head' }, title), nav, body);
  const root = el('div', { className: 'hm lb-modal', ariaHidden: 'true' }, dialog);
  const m = { root, nav, body, returnFocus: null, leaving: false };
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

export function initLeaderboard({ before, base = new URL('./', import.meta.url).href, names = {}, onPlayer, streaks, sound: playSound, music = 'fi2mu.mp3' } = {}) {
  if (!before || document.querySelector('.lb-btn')) return;
  sound = playSound || null;
  document.head.append(el('style', { textContent: CSS }));

  const cache = new Map();
  const get = (f) => {
    if (!cache.has(f)) cache.set(f, fetch(base + f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
    return cache.get(f);
  };

  const state = { index: null, month: null, data: null, tab: 'server', modes: {}, maps: 'played', scope: { ...SCOPE_DEFAULT }, failed: false };
  const lb = createModal('Server', 'Leaderboard');
  const cm = createModal('Custom', 'Invasions');
  cm.root.classList.add('lb-custom');
  const pg = createModal('Maps', 'played');
  pg.root.classList.add('lb-page');

  const openCustom = (kind) => {
    const d = state.data;
    if (!d) return;
    const inv = kind === 'inv';
    const rows = (d.custom && d.custom[kind]) || [];
    cm.setTitle('Custom', inv ? 'Invasions' : 'Defenders');
    const table = el('div', { className: 'lb-ctw' }, el('div', { className: 'lb-ct' },
      el('div', { className: 'lb-cr lb-ch' }, el('span', { textContent: inv ? 'Invasion' : 'Scenario' }), ...CUSTOM_COLUMNS.map(([, n]) => el('span', { textContent: n }))),
      ...rows.map((r, i) => el('div', { className: 'lb-cr' }, el('span', {}, el('i', { textContent: i + 1 }), r.name), ...CUSTOM_COLUMNS.map(([k]) => el('span', { textContent: fmt(r[k] || 0) }))))));
    cm.body.replaceChildren(...[
      el('p', { className: 'lb-muted', textContent: `${monthName(d.id)} - custom ${inv ? 'invasions' : 'scenarios'} with at least one started game` }),
      d.custom_from ? el('p', { className: 'lb-expl', textContent: `Custom ${inv ? 'invasion' : 'defender'} stats are counted from ${day(d.custom_from)}.` }) : null,
      rows.length ? table : el('p', { className: 'lb-muted', textContent: `No custom ${inv ? 'invasion' : 'defender'} games recorded yet.` })].filter(Boolean));
    cm.open();
  };

  const openRanking = (main, accent, rows, value, tip, name, who, opts = {}) => {
    const d = state.data;
    if (!d) return;
    const pages = Math.max(1, Math.ceil(rows.length / LIST_PREVIEW));
    let page = 0;
    const draw = () => {
      const from = page * LIST_PREVIEW;
      const prev = el('button', { type: 'button', className: 'lb-pg', textContent: '‹', ariaLabel: 'Previous page', disabled: page === 0, onclick: () => { sfx('rank'); page -= 1; draw(); } });
      const next = el('button', { type: 'button', className: 'lb-pg', textContent: '›', ariaLabel: 'Next page', disabled: page >= pages - 1, onclick: () => { sfx('rank'); page += 1; draw(); } });
      pg.body.replaceChildren(...[
        el('div', { className: 'lb-mrow' }, el('p', { className: 'lb-muted', textContent: `${monthName(d.id)} - ${opts.label || `top ${rows.length}`}` }), opts.tools || null),
        opts.note ? el('p', { className: 'lb-expl', textContent: opts.note }) : null,
        list(rows.slice(from, from + LIST_PREVIEW), name || ((r) => known(r.name) || `#${r.id}`), value, !!who, tip, null, from),
        pages > 1 ? el('div', { className: 'lb-pager' }, prev, el('span', { textContent: `${from + 1}–${Math.min(rows.length, from + LIST_PREVIEW)} of ${rows.length}` }), next) : null].filter(Boolean));
    };
    pg.setTitle(main, accent);
    draw();
    pg.open();
  };

  const mapModes = (repaint) => el('div', { className: 'lb-modes' }, [['played', 'Played'], ['beaten', 'Beaten']].map(([k, n]) =>
    el('button', { type: 'button', textContent: n, className: k === state.maps ? 'on' : '', onclick: () => { if (k === state.maps) return; sfx('table'); state.maps = k; repaint(); } })));
  const mapView = (d) => {
    const beaten = state.maps === 'beaten';
    const total = beaten ? d.totals.maps_beaten : d.totals.maps_played;
    return { beaten, rows: (beaten ? d.beaten : d.maps) || [], tip: (r) => pctText(r.v, total, `all maps ${state.maps}`) };
  };
  const mapName = (r) => known(r.name) || `#${r.id}`;
  const openMaps = (sync) => {
    const v = mapView(state.data);
    openRanking('Maps', '', v.rows, (r) => fmt(r.v), v.tip, mapName, false, {
      label: `${v.rows.length} maps ${state.maps}`,
      tools: mapModes(() => { sync(); openMaps(sync); }),
      note: v.beaten ? BEATEN_NOTE : null,
    });
  };
  const mapsCard = () => {
    const box = el('section', { className: 'lb-card', style: `--g:${SERVER_COLOR}` });
    const paint = () => {
      const v = mapView(state.data);
      const title = el('button', { type: 'button', className: 'lb-open lb-card-t', textContent: 'Maps', title: 'Show all maps', onclick: () => { sfx('rank'); openMaps(paint); } });
      box.replaceChildren(...[el('h4', { className: 'lb-card-h' }, title, mapModes(paint)),
        v.beaten ? el('p', { className: 'lb-expl', textContent: BEATEN_NOTE }) : null,
        list(v.rows.slice(0, LIST_PREVIEW), mapName, (r) => fmt(r.v), false, v.tip)].filter(Boolean));
    };
    paint();
    return box;
  };

  const btn = el('button', { type: 'button', className: 'lb-btn', title: 'Server leaderboard', ariaLabel: 'Open server leaderboard' });
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5.5v1.2A2.8 2.8 0 0 0 8 10M16 6h2.5v1.2A2.8 2.8 0 0 1 16 10M12 13v4M9 20h6M10 17h4"/></svg><span>Leaderboard</span>';
  const tools = el('div', { className: 'lb-tools' });
  before.before(tools);
  tools.append(btn, before);

  const monthSel = el('select', { ariaLabel: 'Month' });
  const tabsBox = el('div', { className: 'lb-tabs' });
  const scopeSel = el('select', { ariaLabel: 'Filter', hidden: true });
  lb.nav.append(monthSel, scopeSel, tabsBox);

  const openPlayer = (id, name) => {
    if (!onPlayer) return;
    onPlayer(id, name);
    stack.slice().forEach((m) => m.handoff());
  };

  const known = (n) => (n && n !== 'null' && n !== 'undefined' ? n : null);
  const pname = (r) => known(r.name) || `Player #${r.id}`;
  const nameCell = (r, who) => (who && onPlayer
    ? el('button', { type: 'button', className: 'lb-n', textContent: pname(r), title: pname(r), onclick: () => openPlayer(r.id, known(r.name) || String(r.id)) })
    : el('span', { className: 'lb-n', textContent: pname(r), title: pname(r) }));

  const valueCell = (text, tip) => {
    const e = el('em', { textContent: text });
    if (tip) { e.className = 'tip'; e.setAttribute('data-tip', tip); }
    return e;
  };
  const plainName = (r, name, act) => {
    const fn = act && act(r);
    if (!fn) return el('span', { className: 'lb-n', textContent: name(r) });
    return el('button', { type: 'button', className: 'lb-n lb-open', textContent: name(r), onclick: () => { sfx('rank'); fn(); } });
  };
  const list = (rows, name, value, who, tip, act, offset = 0) => el('ol', { className: 'lb-list' }, rows.length
    ? rows.map((r, i) => el('li', { className: i + offset < 3 ? `r${i + offset + 1}` : '' }, el('i', { textContent: i + offset + 1 }),
      who ? nameCell(r, true) : plainName(r, name, act),
      valueCell(value(r), tip ? tip(r) : null)))
    : el('li', {}, el('span', { className: 'lb-n', textContent: 'No data yet' })));
  const players = (rows, tip) => list(rows, (r) => r.name, (r) => fmt(r.v), true, tip);
  const pctText = (v, total, what) => {
    if (!(total > 0) || !(v > 0)) return null;
    const x = (v / total) * 100;
    const s = x < 1 ? '<1' : x < 10 ? x.toFixed(1).replace(/\.0$/, '') : String(Math.round(x));
    return `${s}% of ${what}`;
  };
  const factionName = (map) => (r) => (map && map[r.id]) || `Faction #${r.id}`;

  const card = (title, content, color, extra, open, arrow = true) => el('section', { className: 'lb-card', style: `--g:${color}` },
    el('h4', { className: 'lb-card-h' },
      open ? el('button', { type: 'button', className: arrow ? 'lb-open lb-card-t' : 'lb-card-t plain', textContent: title, title: `Show all ${title.toLowerCase()}`, onclick: () => { sfx('rank'); open(); } }) : el('span', { textContent: title }),
      extra ? el('small', { className: 'lb-card-x', textContent: extra }) : null), content);

  const rowsOf = (data, k) => {
    const own = data[k] || [];
    if (k === 'streak' && !own.length && streaks && state.month && STREAK_FALLBACK_MONTHS.includes(state.month.id)) return streaks();
    return own;
  };

  function modeCard(def, data, color) {
    const modes = def.modes.filter(([k]) => Array.isArray(data[k]));
    if (!modes.length) return null;
    const box = el('section', { className: 'lb-card acc', style: `--g:${color}` });
    const paint = () => {
      const active = modes.find(([k]) => k === state.modes[def.t]) || modes.find(([k]) => k === def.def) || modes[0];
      const chips = modes.length > 1 ? el('div', { className: 'lb-modes' }, modes.map(([k, n]) =>
        el('button', { type: 'button', textContent: n, className: k === active[0] ? 'on' : '', onclick: () => { if (k === active[0]) return; sfx('table'); state.modes[def.t] = k; paint(); } })))
        : null;
      const rows = rowsOf(data, active[0]);
      const title = rows.length > TOP
        ? el('button', { type: 'button', className: 'lb-card-t plain', textContent: def.t, title: `Show all ${def.t.toLowerCase()}`, onclick: () => { sfx('rank'); openRanking(def.t, modes.length > 1 ? active[1] : 'ranking', rows, (r) => fmt(r.v), null, (r) => r.name, true); } })
        : el('span', { textContent: def.t });
      box.replaceChildren(el('h4', { className: 'lb-card-h' }, title, chips), players(rows.slice(0, TOP)));
    };
    paint();
    return box;
  }

  const tintRows = (grid) => {
    const paint = () => {
      const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length);
      [...grid.children].forEach((c, i) => c.style.setProperty('--g', WEAPON_SHADES[Math.floor(i / cols) % WEAPON_SHADES.length]));
    };
    paint();
    if (window.ResizeObserver) new ResizeObserver(paint).observe(grid);
  };

  const needsMonth = () => state.tab !== 'hall' && state.tab !== 'events';
  const loading = () => el('p', { className: 'lb-muted', textContent: 'Loading…' });

  async function openLb() {
    lb.open();
    if (!state.index) {
      renderTabs();
      lb.body.replaceChildren(loading());
      try {
        state.index = await get('index.json');
        state.index.months = state.index.months.filter((m) => m.id >= FIRST_MONTH_ID);
        monthSel.replaceChildren(
          el('option', { value: ALL_ID, textContent: 'All time' }),
          ...state.index.months.map((m) => el('option', { value: m.id, textContent: monthName(m.id) + (m.closed ? '' : ' (in progress)') })));
        state.month = state.index.months[0] || null;
        if (state.month) monthSel.value = state.month.id;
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
    try { state.data = await get(monthFile(state.month.id)); } catch { lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Could not load this month.' })); return; }
    if (needsMonth()) render();
  }

  scopeSel.onchange = () => {
    sfx('table');
    state.scope[state.tab] = scopeSel.value;
    if (state.tab === 'hall') render(); else if (evData) renderEvents();
  };

  monthSel.onchange = () => {
    sfx('table');
    state.month = monthSel.value === ALL_ID ? ALL_MONTH : state.index.months.find((m) => m.id === monthSel.value);
    load();
  };

  function renderTabs() {
    tabsBox.replaceChildren(...TABS.map(([k, n]) =>
      el('button', { type: 'button', textContent: n, className: state.tab === k ? 'on' : '', onclick: () => { if (state.tab === k) return; sfx('tab'); state.tab = k; show(); } })));
    monthSel.hidden = !needsMonth();
    scopeSel.hidden = needsMonth();
    if (!needsMonth()) {
      const years = evData ? [...new Set(evData.map((e) => String(e.date || '').slice(0, 4)).filter(Boolean))].sort().reverse() : [];
      const opts = state.tab === 'hall' ? HALL_SCOPES : [['all', 'All events'], ...years.map((y) => [y, y])];
      scopeSel.replaceChildren(...opts.map(([v, n]) => el('option', { value: v, textContent: n })));
      if (!opts.some(([v]) => v === state.scope[state.tab])) state.scope[state.tab] = SCOPE_DEFAULT[state.tab];
      scopeSel.value = state.scope[state.tab];
    }
    lb.root.classList.toggle('hall', state.tab === 'hall');
    if (state.tab === 'events') lb.setTitle('Community', 'Events'); else lb.setTitle('Server', 'Leaderboard');
  }

  function render() {
    compact = needsMonth() && !!state.month && state.month.id === ALL_ID;
    renderTabs();
    if (state.tab === 'events') { showEvents(); return; }
    if (state.tab === 'hall') { lb.body.replaceChildren(...hall()); lb.body.scrollTop = 0; return; }
    const d = state.data;
    if (!d) return;
    const t = { ...d.totals }, out = [];
    t.waves_cleared = t.waves_global > 0 ? t.waves_global : t.waves_est > 0 ? t.waves_est : null;
    const kills = Object.fromEntries((d.popular || []).map((r) => [r.id, r.v]));
    if (state.tab === 'players') {
      for (const [group, color, defs] of GROUPS) {
        const cards = defs.map((def) => modeCard(def, d.players, color)).filter(Boolean);
        if (cards.length) out.push(el('h3', { className: 'lb-h', textContent: group, style: `--g:${color}` }), el('div', { className: 'lb-grid' }, cards));
      }
    } else if (state.tab === 'server') {
      const named = (r) => known(r.name) || `#${r.id}`;
      out.push(el('div', { className: 'lb-tot' }, TILES.map(([k, n], i) => el('div', { style: `--t:${TILE_ROW_COLORS[Math.floor(i / TILES_PER_ROW)] || TILE_ROW_COLORS[0]}` }, el('span', { textContent: n }), el('b', { textContent: t[k] == null ? '-' : fmt(t[k]) })))));
      const kt = t.kills > 0 ? t.kills : 0;
      const popTotal = (d.popular || []).reduce((a, r) => a + r.v, 0);
      const cards = [
        mapsCard(),
        card('Heroes', list(d.heroes.slice(0, LIST_PREVIEW), named, (r) => fmt(r.v), false, (r) => pctText(r.v, t.heroes_played, 'all heroes played')), SERVER_COLOR, '', d.heroes.length > LIST_PREVIEW ? () => openRanking('Heroes', 'played', d.heroes, (r) => fmt(r.v), (r) => pctText(r.v, t.heroes_played, 'all heroes played'), mapName, false, { label: `${d.heroes.length} heroes played` }) : null),
        card('Units', list(d.units.slice(0, LIST_PREVIEW), named, (r) => fmt(r.v), false, (r) => pctText(r.v, t.units_played, 'all units played')), SERVER_COLOR, '', d.units.length > LIST_PREVIEW ? () => openRanking('Units', 'played', d.units, (r) => fmt(r.v), (r) => pctText(r.v, t.units_played, 'all units played'), mapName, false, { label: `${d.units.length} units played` }) : null),
        card('Defenders played', list(d.defenders, factionName(names.defenders), (r) => `${fmt(r.kills)} kills`, false, (r) => pctText(r.kills, kt, 'all kills'), (r) => (r.id === CUSTOM_FACTION ? () => openCustom('def') : null)), SERVER_COLOR),
        card('Invasions faced', list(d.invaders, factionName(names.invaders), (r) => `${fmt(r.kills)} kills`, false, (r) => pctText(r.kills, kt, 'all kills'), (r) => (r.id === CUSTOM_FACTION ? () => openCustom('inv') : null)), SERVER_COLOR)];
      if (Array.isArray(d.popular)) cards.push(card('Popular Weapons', list(d.popular.slice(0, TOP), (r) => WEAPONS[r.id] || r.id, (r) => `${fmt(r.v)} kills`, false, (r) => pctText(r.v, popTotal, 'all kills')), SERVER_COLOR));
      out.push(el('div', { className: 'lb-grid' + (cards.length === 5 ? ' five' : '') }, cards));
    } else {
      const grid = el('div', { className: 'lb-grid wp' }, [
        ...Object.entries(WEAPONS).map(([k, n]) => {
          const rows = d.weapons[k] || [];
          return card(n, players(rows.slice(0, WEAPON_PREVIEW)), WEAPON_SHADES[0], kills[k] ? `${fmt(kills[k])} kills` : '', rows.length > WEAPON_PREVIEW ? () => openRanking(n, 'kills', rows, (r) => fmt(r.v), null, (r) => r.name, true) : null, false);
        }),
        ...EXTRA_WEAPON_CARDS.filter(([k]) => Array.isArray(d.players[k])).map(([k, n]) => {
          const rows = d.players[k];
          return card(n, players(rows.slice(0, WEAPON_PREVIEW)), WEAPON_SHADES[0], '', rows.length > WEAPON_PREVIEW ? () => openRanking(n, 'ranking', rows, (r) => fmt(r.v), null, (r) => r.name, true) : null, false);
        })]);
      out.push(grid);
      tintRows(grid);
    }
    lb.body.replaceChildren(...out);
    lb.body.scrollTop = 0;
  }

  function hall() {
    const limit = state.scope.hall === 'all' ? Infinity : +state.scope.hall || Infinity;
    const months = (state.index ? [...state.index.months] : []).sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, limit);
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
      el('tbody', {}, months.map((m) => el('tr', { className: m.closed ? '' : 'live' },
        el('td', { className: 'lb-hm' }, monthName(m.id), m.closed ? null : el('small', { textContent: '(in progress)' })), ...keys.map((k) => cell(m.champs && m.champs[k])))))))];
  }

  let evData = null;

  async function showEvents() {
    if (!evData) {
      lb.body.replaceChildren(loading());
      try {
        const raw = await get('events.json');
        const base = raw.events.map(normalizeEvent);
        const have = new Set(base.map((e) => e.id));
        evData = [...base, ...LOCAL_EVENTS.filter((e) => !have.has(e.id)).map(normalizeEvent)];
      } catch {
        if (state.tab === 'events') lb.body.replaceChildren(el('p', { className: 'lb-muted', textContent: 'Events are not available yet.' }));
        return;
      }
    }
    if (state.tab === 'events') { renderTabs(); renderEvents(); }
  }

  const lineRow = (r) => (r.kind === 'plain' ? el('div', { className: 'lb-ln plain' }, el('span', { textContent: r.name })) : el('div', { className: 'lb-ln' + (r.x.startsWith('>') ? ' dim' : '') },
    r.kind === 'rank' ? el('b', { className: 'lb-rk ' + (r.rank <= 3 ? `r${r.rank}` : 'n'), textContent: r.rank }) : el('b', { className: 'lb-rk m' }),
    r.who ? el('span', {}, el('strong', { className: 'lb-who', textContent: r.who }), ` - ${r.what}`) : el('span', { textContent: r.name }),
    r.val ? el('span', { className: 'lb-v' + (r.sub ? ' sub' : '') }, r.val, r.pct ? el('small', { textContent: r.pct }) : null) : null));

  const colsFor = (n) => (n <= 3 ? n : n === 4 ? 2 : 3);

  const sectionCard = (s) => el('div', { className: 'lb-sec' },
    s.h ? el('h4', { className: 'lb-sec-h', textContent: s.h }) : null,
    s.note ? el('p', { className: 'lb-note', textContent: s.note }) : null,
    layoutRows(s.items, s.h).map(lineRow));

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
      const blocks = blocksOf(e.lines);
      for (let i = 0; i < blocks.length;) {
        if (blocks[i].n) { body.append(el('p', { className: 'lb-expl', textContent: blocks[i].n })); i += 1; continue; }
        const secs = [];
        while (i < blocks.length && blocks[i].sec) secs.push(blocks[i++].sec);
        body.append(el('div', { className: 'lb-secs' + (secs.length === 1 ? ' one' : ''), style: `column-count:${colsFor(secs.length)};column-width:290px` }, secs.map(sectionCard)));
      }
    };
    card.addEventListener('toggle', () => { if (card.open) fill(); });
    return card;
  }

  function renderEvents() {
    const sorted = [...evData].filter((e) => state.scope.events === 'all' || String(e.date || '').startsWith(state.scope.events)).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const groups = [
      ['Weekend Events', sorted.filter((e) => e.series !== 'lotr'), EVENTS_NOTE],
      ['LOTR Event Series', sorted.filter((e) => e.series === 'lotr')],
    ];
    lb.body.replaceChildren(...groups.map(([name, items, note]) => {
      const head = el('summary', { className: 'lb-h' }, el('span', { textContent: name }), el('small', { textContent: String(items.length) }), el('i', { className: 'lb-ruler' }), el('i', { className: 'lb-chev' }));
      head.addEventListener('click', () => sfx('rank'));
      return el('details', { className: 'lb-grp' }, head,
        el('div', { className: 'lb-grpbody' }, note ? el('p', { className: 'lb-expl', textContent: note }) : null,
          items.length ? items.map(eventCard) : el('p', { className: 'lb-muted', textContent: 'No events yet.' })));
    }));
    lb.body.scrollTop = 0;
  }

  const syncTools = () => {
    const input = document.getElementById('search');
    const wrap = input && input.closest('.search-wrap');
    if (!input || !wrap || !input.offsetHeight) return;
    for (const k of ['width', 'marginLeft', 'marginRight', 'height', 'minHeight']) { tools.style[k] = ''; btn.style[k] = ''; }
    const pageSel = before.querySelector('select');
    if (pageSel) pageSel.style.height = '';
    wrap.style.minWidth = '';
    if (matchMedia('(max-width:760px)').matches) return;
    const sel = before.querySelector('select');
    const ref = document.querySelector('.filters select:not(#page-size)') || sel;
    const h = ref ? ref.offsetHeight : 0;
    if (h > 0) {
      btn.style.height = btn.style.minHeight = `${h}px`;
      if (sel) sel.style.height = `${h}px`;
    }
    if (matchMedia('(min-width:1051px)').matches) {
      tools.style.width = 'max-content';
      const natural = Math.ceil(tools.offsetWidth);
      tools.style.width = '';
      wrap.style.minWidth = `${natural}px`;
    }
    tools.style.width = `${input.offsetWidth}px`;
    tools.style.marginLeft = 'auto';
    const gap = tools.getBoundingClientRect().right - input.getBoundingClientRect().right;
    if (gap > 0.5) tools.style.marginRight = `${gap}px`;
  };
  syncTools();
  requestAnimationFrame(syncTools);
  addEventListener('resize', syncTools);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncTools);
  if (window.ResizeObserver && tools.parentElement) new ResizeObserver(syncTools).observe(tools.parentElement);
  btn.onclick = openLb;

  const label = document.querySelector('.website-status');
  if (label && music) {
    const audio = new Audio(music);
    const note = el('button', { type: 'button', className: 'lb-music', ariaLabel: 'Play music' });
    note.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
    const setOn = (on) => { note.classList.toggle('on', on); note.setAttribute('aria-pressed', String(on)); note.setAttribute('aria-label', on ? 'Stop music' : 'Play music'); };
    setOn(false);
    note.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (audio.paused) audio.play().catch(() => {});
      else { audio.pause(); audio.currentTime = 0; }
    };
    for (const ev of ['play', 'playing']) audio.addEventListener(ev, () => setOn(true));
    for (const ev of ['pause', 'ended', 'error']) audio.addEventListener(ev, () => setOn(false));
    label.classList.add('has-music');
    label.append(note);
  }
}
