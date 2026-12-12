const fs = require('fs');
const ROOT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '.';
const DOCS = ROOT + '/docs', SNAPS = ROOT + '/snapshots', OUT = DOCS + '/leaderboard';
const nowArg = process.argv.indexOf('--now');

const TOP_N = 10, TOP_WEAPON = 5, TOP_LIST = 10, TOP_PODIUM = 3, TOP_TIES = 15, DAY_MS = 86400000;
const VERSION = 6;
const FACTION_LIMIT = 12;
const CUSTOM_SINCE = Date.UTC(2026, 11, 12);
const CUSTOM_INV_NAMES = { 2: 'Mordor & Isengard', 3: 'LOTR', 4: 'Mulan', 5: 'Isengard', 6: 'Rome', 7: 'Barbarians', 9: 'Triax', 11: 'Chaos Party', 12: 'Powder Clan',
  13: 'Snagas Only', 14: 'Snagas Only', 15: 'Sith', 16: 'Zombies', 17: 'Zombies', 18: 'Orcs Combined', 19: 'Farmers', 21: 'Sylvania', 22: 'Greeks',
  23: 'Peasants Only', 24: 'Nomads', 25: 'Greenskins', 26: 'Greenskins', 27: 'Sigmar', 28: 'Dunland', 29: 'Umbar', 30: 'Persia', 31: 'Angband',
  32: 'Barad', 33: 'Rhun', 34: 'Rohan & Gondor' };
const CUSTOM_DEF_NAMES = { 2: 'Gamblers', 10: 'Jedi', 11: 'Survivors' };
const CUSTOM_OTHERS = 'Others';
const CUSTOM_KEYS = ['started', 'kills', 'waves', 'won'];
const STREAK_FALLBACK_MONTHS = new Set(['2026-12']);
const FIRST_MONTH = Date.UTC(2026, 11, 1);
const COUNTERS = ['kills', 'score', 'headshots', 'shielding', 'crowd', 'recruits', 'waves', 'wins', 'quests', 'points', 'bosses', 'finals',
  'chests', 'chestsOpened', 'silver', 'boxes', 'commands', 'animations', 'runs250', 'runs500', 'runs1000', 'cavmelee', 'cavranged'];
const DERIVED = ['melee', 'ranged', 'cav'];
const METRICS = [...COUNTERS.filter(k => k !== 'cavmelee' && k !== 'cavranged'), ...DERIVED];

const MELEE_KEYS = ['w1h', 'w2h', 'pole', 'spear', 'other'], RANGED_KEYS = ['throw', 'bow', 'xbow', 'firearm', 'magic'];
const WEAPONS = ['w1h', 'w2h', 'pole', 'spear', 'bow', 'xbow', 'throw', 'firearm', 'magic', 'other'];
const CHAMP_METRICS = ['score', 'waves', 'ranged', 'melee', 'quests'];

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const utcDay = (t) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
const pos = (v) => (v > 0 ? v : 0);

function listSnapshotDays() {
  if (!fs.existsSync(SNAPS)) return [];
  return fs.readdirSync(SNAPS).filter(n => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).map(n => Date.parse(n.slice(0, 10))).sort((a, b) => a - b);
}

function top(rows, key, n) {
  return rows.filter(r => r[key] > 0).sort((a, b) => b[key] - a[key] || String(a.name).localeCompare(String(b.name))).slice(0, n)
    .map(r => ({ id: r.id, name: r.name, v: r[key] }));
}

function podium(list, value) {
  const s = list.filter(r => value(r) > 0);
  const cut = s.length >= TOP_PODIUM ? value(s[TOP_PODIUM - 1]) : 0;
  return s.filter(r => value(r) >= cut).slice(0, TOP_TIES).map(r => ({ id: r.id, name: r.name, v: value(r), r: 1 + s.filter(o => value(o) > value(r)).length }));
}
const sortedBy = (rows, key) => rows.filter(r => r[key] > 0).sort((a, b) => b[key] - a[key] || String(a.name).localeCompare(String(b.name)));
const rankMap = (obj, names, n) => Object.entries(obj).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n)
  .map(([id, v]) => ({ id: +id, name: (names && names[id]) || null, v }));


function customBoard(end, base, names) {
  const groups = new Map();
  for (const [gid, e] of Object.entries(end || {})) {
    const o = (base || {})[gid] || {};
    const d = Object.fromEntries(CUSTOM_KEYS.map(k => [k, pos((e[k] || 0) - (o[k] || 0))]));
    if (d.started < 1) continue;
    const name = names[gid] || CUSTOM_OTHERS;
    const g = groups.get(name) || { name, started: 0, kills: 0, waves: 0, won: 0 };
    for (const k of CUSTOM_KEYS) g[k] += d[k];
    groups.set(name, g);
  }
  const rank = (g) => (g.name === CUSTOM_OTHERS ? 1 : 0);
  return [...groups.values()].sort((a, b) => rank(a) - rank(b) || b.started - a.started || b.kills - a.kills || a.name.localeCompare(b.name));
}

const diffGames = (end, base) => Object.fromEntries(Object.entries(end || {}).map(([k, v]) => [k, pos(v - ((base || {})[k] || 0))]).filter(([, v]) => v > 0));

function summarize(baseRows, endRows, baseSp, endSp, names, baseGames, endGames, streaks) {
  const base = new Map((baseRows || []).map(r => [r.id, r]));
  const rows = [];
  for (const r of endRows) {
    const b = base.get(r.id) || {};
    const d = { id: r.id, name: r.name, fac: { as: {}, vs: {} } };
    for (const k of [...COUNTERS, ...WEAPONS]) d[k] = pos((r[k] || 0) - (b[k] || 0));
    d.cav = d.cavmelee + d.cavranged;
    d.melee = pos(MELEE_KEYS.reduce((a, k) => a + d[k], 0) - d.cavmelee);
    d.ranged = pos(RANGED_KEYS.reduce((a, k) => a + d[k], 0) - d.cavranged);
    for (const side of ['as', 'vs']) for (const [fid, o] of Object.entries((r.fac && r.fac[side]) || {})) {
      const bo = (b.fac && b.fac[side] && b.fac[side][fid]) || {};
      const kills = pos((o.kills || 0) - (bo.kills || 0)), wins = pos((o.wins || 0) - (bo.wins || 0));
      if (kills || wins) d.fac[side][fid] = { kills, wins };
    }
    if (d.kills || d.waves || d.quests || d.wins) rows.push(d);
  }
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  const sp = { h: {}, n: {}, m: {} };
  for (const [pid, e] of Object.entries(endSp || {})) for (const kind of ['h', 'n', 'm']) {
    const baseKind = (baseSp && baseSp[pid] && baseSp[pid][kind]) || {};
    for (const [key, v] of Object.entries(e[kind] || {})) {
      const dv = pos(v - (baseKind[key] || 0));

      sp[kind][key] = kind === 'm' ? Math.max(sp.m[key] || 0, dv) : (sp[kind][key] || 0) + dv;
    }
  }
  const faction = (side) => {
    const t = {};
    for (const r of rows) for (const [fid, o] of Object.entries(r.fac[side])) { const x = (t[fid] ||= { kills: 0, wins: 0 }); x.kills += o.kills; x.wins += o.wins; }
    return Object.entries(t).sort((a, b) => b[1].kills - a[1].kills).slice(0, FACTION_LIMIT).map(([id, o]) => ({ id: +id, ...o }));
  };
  const weapons = {}; for (const w of WEAPONS) weapons[w] = top(rows, w, TOP_WEAPON);
  const players = {}; for (const m of METRICS) players[m] = top(rows, m, TOP_N);
  players.streak = top(streaks || [], 'streak', TOP_N);

  const exPlayed = diffGames(endGames && endGames.played, baseGames && baseGames.played);
  const exWon = diffGames(endGames && endGames.won, baseGames && baseGames.won);
  for (const [scene, v] of Object.entries(exPlayed)) sp.m[scene] = Math.max(sp.m[scene] || 0, v);
  const bestWins = {};
  for (const r of rows) for (const [fid, o] of Object.entries(r.fac.vs)) bestWins[fid] = Math.max(bestWins[fid] || 0, o.wins);
  const sumOf = (o) => Object.values(o).reduce((a, v) => a + v, 0);
  const exWaves = pos(((endGames && endGames.waves) || 0) - ((baseGames && baseGames.waves) || 0));
  const popular = WEAPONS.map(w => ({ id: w, v: sum(w) })).filter(r => r.v > 0).sort((a, b) => b.v - a.v);
  const champs = Object.fromEntries(CHAMP_METRICS.map(m => [m, podium(sortedBy(rows, m), r => r[m])]));
  return {
    totals: { kills: sum('kills'), waves: sum('waves'), wins: sum('wins'), quests: sum('quests'), bosses: sum('bosses'), finals: sum('finals'),
      chests: sum('chests'), headshots: sum('headshots'), score: sum('score'), active_players: rows.length,
      games_won: Math.max(sumOf(bestWins), sumOf(exWon)), maps_played: sumOf(sp.m), waves_global: exWaves, waves_est: rows.reduce((a, r) => Math.max(a, r.waves), 0) },
    champs,
    players, weapons, popular,
    maps: rankMap(sp.m, names && names.m, TOP_LIST), heroes: rankMap(sp.h, names && names.h, TOP_LIST), units: rankMap(sp.n, names && names.n, TOP_LIST),
    defenders: faction('as'), invaders: faction('vs'),
    custom: {
      inv: customBoard(endGames && endGames.custom && endGames.custom.inv, baseGames && baseGames.custom && baseGames.custom.inv, CUSTOM_INV_NAMES),
      def: customBoard(endGames && endGames.custom && endGames.custom.def, baseGames && baseGames.custom && baseGames.custom.def, CUSTOM_DEF_NAMES),
    },
  };
}

const champsOf = (body) => Object.fromEntries(CHAMP_METRICS.map(m => [m, (body.champs && body.champs[m]) || podium((body.players && body.players[m]) || [], r => r.v)]));

function main() {
  const cur = readJson(DOCS + '/stats.json'), curSpawns = readJson(DOCS + '/spawns.json');
  if (!cur || !Array.isArray(cur.players) || !curSpawns) { console.error('leaderboard: docs/stats.json or docs/spawns.json missing, skipped'); return; }
  const now = nowArg > 0 ? Date.parse(process.argv[nowArg + 1]) : cur.updated;
  const since = cur.since, sinceDay = utcDay(since);
  const days = listSnapshotDays();
  const cache = new Map(); const load = (d) => { if (!cache.has(d)) cache.set(d, readJson(SNAPS + '/' + dayKey(d) + '.json')); return cache.get(d); };
  fs.mkdirSync(OUT, { recursive: true });

  function month(start, end, id) {
    const closed = end <= now, file = `${OUT}/month-${id}.json`;
    const old = closed && fs.existsSync(file) ? readJson(file) : null;
    const kept = old && old.closed ? { id, start, end, closed, complete: old.complete, champs: champsOf(old) } : null;
    if (kept && old.v === VERSION) return kept;

    const fail = () => kept;
    let baseRows = [], baseSp = {}, baseGames = {}, baseTime = since, complete;
    const before = days.filter(x => x <= start);
    if (before.length) {
      const bd = before[before.length - 1], snap = load(bd);
      if (!snap || !Array.isArray(snap.players)) return fail();
      baseRows = snap.players; baseSp = snap.spawns || {}; baseGames = snap.games || {}; baseTime = snap.time; complete = bd === start;
    } else if (sinceDay >= start) {
      complete = since <= start;
    } else {
      const after = days.find(x => x > start), snap = after !== undefined && load(after);
      if (!snap) return fail();
      baseRows = snap.players; baseSp = snap.spawns || {}; baseGames = snap.games || {}; baseTime = snap.time; complete = false;
    }
    let endRows, endSp, endGames, endTime;
    if (closed) {
      const ed = days.find(x => x >= end), snap = ed !== undefined && load(ed);
      if (!snap || !Array.isArray(snap.players)) return fail();
      endRows = snap.players; endSp = snap.spawns || {}; endGames = snap.games || {}; endTime = snap.time; complete = complete && ed === end;
    } else { endRows = cur.players; endSp = curSpawns.players; endGames = cur.games || {}; endTime = cur.updated; }

    const best = new Map(), nameOf = new Map();
    const take = (rows) => {
      for (const r of rows || []) {
        const t = r.daystreakday * DAY_MS, v = r.daystreak;
        if (!(r.daystreakday > 0 && v > 0) || t < start || t >= end) continue;
        nameOf.set(r.id, r.name);
        if (v > (best.get(r.id) || 0)) best.set(r.id, v);
      }
    };
    for (const d of days) if (d >= start && d <= end) { const sn = load(d); if (sn && Array.isArray(sn.players)) take(sn.players); }
    take(endRows);
    if (STREAK_FALLBACK_MONTHS.has(id)) {
      for (const r of endRows) {
        if (!(r.streak > 0)) continue;
        nameOf.set(r.id, r.name);
        if (r.streak > (best.get(r.id) || 0)) best.set(r.id, r.streak);
      }
    }
    const streaks = [...best].map(([id, v]) => ({ id, name: nameOf.get(id), streak: v }));

    const body = { v: VERSION, id, start, end, closed, complete, data_from: baseTime, data_to: endTime, generated: now, custom_from: start < CUSTOM_SINCE && end > CUSTOM_SINCE ? CUSTOM_SINCE : null,
      ...summarize(baseRows, endRows, baseSp, endSp, curSpawns.names, baseGames, endGames, streaks) };
    fs.writeFileSync(file, JSON.stringify(body));
    return { id, start, end, closed, complete, champs: champsOf(body) };
  }

  const first = new Date(since), index = [];
  const firstId = new Date(FIRST_MONTH).toISOString().slice(0, 7);
  for (const f of fs.readdirSync(OUT)) {
    const m = /^month-(\d{4}-\d{2})\.json$/.exec(f);
    if (m && m[1] < firstId) fs.unlinkSync(OUT + '/' + f);
  }
  for (let start = Math.max(FIRST_MONTH, Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1)); start <= now; ) {
    const d = new Date(start), end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    const entry = month(start, end, `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
    if (entry) index.push(entry);
    start = end;
  }
  index.sort((a, b) => b.start - a.start);

  fs.writeFileSync(OUT + '/index.json', JSON.stringify({ updated: now, since, months: index }));
  console.log(`leaderboard: ${index.length} month(s) → ${OUT}`);
}
main();
