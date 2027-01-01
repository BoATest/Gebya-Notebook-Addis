// i18n-progress.mjs — report remaining inline Amharic/English copy ternaries.
//
// P9 tracks the migration from `lang === 'am' ? '…' : '…'` inline ternaries to
// per-screen COPY objects. This script is informational (never fails CI); run
// it after each screen conversion to see the number go down.
//
// Usage:
//   node scripts/i18n-progress.mjs          # top files + total
//   node scripts/i18n-progress.mjs --json   # machine-readable
//   node scripts/i18n-progress.mjs --all    # list every file with > 0

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'src');
// Matches the language check regardless of whether it feeds copy or layout;
// the per-file count still drops sharply as screens move to COPY objects.
const PATTERN = /\b(?:lang|language)\s*===\s*['"]am['"]/g;

function walk(dir) {
  const out = [];
  let entries;
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries) {
    const full = join(dir, name);
    let st;
    try { st = statSync(full); } catch { continue; }
    if (st.isDirectory()) out.push(...walk(full));
    else if (/\.(js|jsx|ts|tsx|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

const rows = [];
let total = 0;
for (const file of walk(SRC)) {
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { continue; }
  const matches = text.match(PATTERN);
  const count = matches ? matches.length : 0;
  if (count > 0) {
    rows.push({ file: relative(SRC, file).split(sep).join('/'), count });
    total += count;
  }
}
rows.sort((a, b) => b.count - a.count || a.file.localeCompare(b.file));

const args = new Set(process.argv.slice(2));
if (args.has('--json')) {
  console.log(JSON.stringify({ total, files: rows.length, rows }, null, 2));
} else {
  const showAll = args.has('--all');
  const limit = showAll ? rows.length : 25;
  console.log(`Inline lang==='am' occurrences: ${total} across ${rows.length} files`);
  for (const row of rows.slice(0, limit)) {
    console.log(`  ${String(row.count).padStart(4)}  ${row.file}`);
  }
  if (!showAll && rows.length > limit) {
    console.log(`  … and ${rows.length - limit} more files (use --all)`);
  }
}
