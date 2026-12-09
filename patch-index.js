// patch-index.js – one-time helper. Run in the repo root:  node patch-index.js
// 1) renames the period labels  "Last week" → "Last 7 days",  "Last month" → "Last 30 days"  (option values are untouched)
// 2) adds the leaderboard script tag before </body>
// Safe to run twice (it skips what is already done). Check the result with `git diff docs/index.html`.
const fs = require('fs');
const file = process.argv[2] || 'docs/index.html';
if (!fs.existsSync(file)) { console.error(`Not found: ${file} (run from the repo root or pass the path)`); process.exit(1); }
let html = fs.readFileSync(file, 'utf8');
const count = (t) => html.split(t).length - 1;
for (const [from, to] of [['Last week', 'Last 7 days'], ['Last month', 'Last 30 days']]) {
  const n = count(from); html = html.split(from).join(to);
  console.log(n ? `"${from}" → "${to}" (${n}x)` : `"${from}" not found (already renamed?)`);
}
const tag = '<script type="module" src="leaderboard/leaderboard-ui.js"></script>';
if (html.includes('leaderboard/leaderboard-ui.js')) console.log('Script tag already present');
else if (!/<\/body>/i.test(html)) { console.error('No </body> found – add this line manually at the end of the page:\n' + tag); process.exit(1); }
else { html = html.replace(/<\/body>/i, `${tag}\n</body>`); console.log('Script tag added'); }
fs.writeFileSync(file, html);
