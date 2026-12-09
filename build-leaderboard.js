const fs = require('fs');
const ROOT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '.';
const DOCS = ROOT + '/docs', SNAPS = ROOT + '/snapshots', OUT = DOCS + '/leaderboard';
const nowArg = process.argv.indexOf('--now');

const TOP_N = 10, TOP_WEAPON = 5, TOP_LIST = 10;
const METRICS = ['kills', 'score', 'waves', 'wins', 'quests', 'bosses', 'finals', 'headshots', 'chests', 'points'];
const WEAPONS = ['w1h', 'w2h', 'pole', 'spear', 'bow', 'xbow', 'throw', 'firearm', 'magic', 'other'];
const CHAMP_METRICS = ['kills', 'score', 'quests', 'waves', 'wins'];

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
const rankMap = (obj, names, n) => Object.entries(obj).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n)
  .map(([id, v]) => ({ id: +id, name: (names && names[id]) || null, v }));

function summarize(baseRows, endRows, baseSp, endSp, names) {
  const base = new Map((baseRows || []).map(r => [r.id, r]));
  const rows = [];
  for (const r of endRows) {
    const b = base.get(r.id) || {};
    const d = { id: r.id, name: r.name, fac: { as: {}, vs: {} } };
    for (const k of [...METRICS, ...WEAPONS]) d[k] = pos((r[k] || 0) - (b[k] || 0));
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
    for (const [key, v] of Object.entries(e[kind] || {})) sp[kind][key] = (sp[kind][key] || 0) + pos(v - (baseKind[key] || 0));
  }
  const faction = (side) => {
    const t = {};
    for (const r of rows) for (const [fid, o] of Object.entries(r.fac[side])) { const x = (t[fid] ||= { kills: 0, wins: 0 }); x.kills += o.kills; x.wins += o.wins; }
    return Object.entries(t).sort((a, b) => b[1].kills - a[1].kills).slice(0, TOP_LIST).map(([id, o]) => ({ id: +id, ...o }));
  };
  const weapons = {}; for (const w of WEAPONS) weapons[w] = top(rows, w, TOP_WEAPON);
  const players = {}; for (const m of METRICS) players[m] = top(rows, m, TOP_N);
  return {
    totals: { kills: sum('kills'), waves: sum('waves'), wins: sum('wins'), quests: sum('quests'), bosses: sum('bosses'), finals: sum('finals'),
      chests: sum('chests'), headshots: sum('headshots'), score: sum('score'), active_players: rows.length },
    players, weapons,
    maps: rankMap(sp.m, names && names.m, TOP_LIST), heroes: rankMap(sp.h, names && names.h, TOP_LIST), units: rankMap(sp.n, names && names.n, TOP_LIST),
    defenders: faction('as'), invaders: faction('vs'),
  };
}

const champsOf = (body) => Object.fromEntries(CHAMP_METRICS.map(m => { const t = body.players[m][0]; return [m, t ? { id: t.id, name: t.name, v: t.v } : null]; }));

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
    if (closed && fs.existsSync(file)) {
      const old = readJson(file);
      if (old && old.closed) return { id, start, end, closed, complete: old.complete, champs: champsOf(old) };
    }
    let baseRows = [], baseSp = {}, baseTime = since, complete;
    const before = days.filter(x => x <= start);
    if (before.length) {
      const bd = before[before.length - 1], snap = load(bd);
      if (!snap || !Array.isArray(snap.players)) return null;
      baseRows = snap.players; baseSp = snap.spawns || {}; baseTime = snap.time; complete = bd === start;
    } else if (sinceDay >= start) {
      complete = since <= start;
    } else {
      const after = days.find(x => x > start), snap = after !== undefined && load(after);
      if (!snap) return null;
      baseRows = snap.players; baseSp = snap.spawns || {}; baseTime = snap.time; complete = false;
    }
    let endRows, endSp, endTime;
    if (closed) {
      const ed = days.find(x => x >= end), snap = ed !== undefined && load(ed);
      if (!snap || !Array.isArray(snap.players)) return null;
      endRows = snap.players; endSp = snap.spawns || {}; endTime = snap.time; complete = complete && ed === end;
    } else { endRows = cur.players; endSp = curSpawns.players; endTime = cur.updated; }

    const body = { id, start, end, closed, complete, data_from: baseTime, data_to: endTime, generated: now,
      ...summarize(baseRows, endRows, baseSp, endSp, curSpawns.names) };
    fs.writeFileSync(file, JSON.stringify(body));
    return { id, start, end, closed, complete, champs: champsOf(body) };
  }

  const first = new Date(since), index = [];
  for (let start = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1); start <= now; ) {
    const d = new Date(start), end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    const entry = month(start, end, `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
    if (entry) index.push(entry);
    start = end;
  }
  index.sort((a, b) => b.start - a.start);

  const titles = {};
  for (const m of index) if (m.closed && m.champs.kills) { const c = m.champs.kills; (titles[c.id] ||= { id: c.id, name: c.name, n: 0 }).n++; }
  fs.writeFileSync(OUT + '/index.json', JSON.stringify({ updated: now, since, months: index, titles: Object.values(titles).sort((a, b) => b.n - a.n).slice(0, 10) }));
  console.log(`leaderboard: ${index.length} month(s) → ${OUT}`);
}
main();
