// check-inline-i18n.mjs — lint rule against NEW inline i18n leaks.
//
// The app has no i18n library yet; many files use
//   lang === 'am' ? 'አማርኛ ጽሑፍ' : 'English text'
// which is fine as long as the branch shown in English mode is actually
// English. This rule flags a ternary whose English branch is a string literal
// containing Ethiopic script — the exact bug class behind I-1..I-4.
//
// Allowlist: the language-switch button intentionally shows the target
// language's own name ("Switch to አማርኛ") in English mode.
//
// Run: pnpm lint:i18n (chained after check-i18n-chars.mjs)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../src', import.meta.url));
const ETHIOPIC = /[\u1200-\u137F\u1380-\u139F\u2D80-\u2DDF\uAB00-\uAB2F]/;

// `lang === 'am' ? "..." : "..."` — capture the English (else) literal.
const AM_FIRST = /lang\s*===\s*['"]am['"]\s*\?\s*(['"`])(?:\\.|(?!\1)[\s\S])*?\1\s*:\s*(['"`])((?:\\.|(?!\2)[\s\S])*?)\2/g;
// `lang === 'en' ? "..." : "..."` — capture the English (then) literal.
const EN_FIRST = /lang\s*===\s*['"]en['"]\s*\?\s*(['"`])((?:\\.|(?!\1)[\s\S])*?)\1\s*:/g;

const ALLOWED_CONTEXT = [/Switch to\s+አማ/];
// Inverted onboarding entries: the English branch intentionally shows the
// Amharic target-language name on the language toggle.
const ALLOWED_LABEL_KEYS = new Set(['langToggleLabel', 'langToggleText']);
const LABEL_EN = /\ben\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      yield* walk(full);
    } else if (/\.(js|jsx|ts|tsx)$/.test(name)) {
      yield full;
    }
  }
}

let violations = 0;
for (const file of walk(ROOT)) {
  const src = readFileSync(file, 'utf8');
  const report = (literal, index) => {
    if (!ETHIOPIC.test(literal)) return;
    if (ALLOWED_CONTEXT.some((re) => re.test(literal))) return;
    const line = src.slice(0, index).split('\n').length;
    const col = index - src.lastIndexOf('\n', index - 1);
    violations++;
    console.error(
      `${relative(process.cwd(), file)}:${line}:${col} — English branch of inline lang ternary contains Ethiopic text: ${JSON.stringify(literal.slice(0, 60))}`
    );
  };
  // labels/ uses `{ en, am }` entries, not inline ternaries. Scan every label
  // English value directly so a leak is caught regardless of which component
  // consumes it (comments that mention the ternary pattern are ignored there).
  if (relative(ROOT, file).split(/[\\/]/).includes('labels')) {
    for (const m of src.matchAll(LABEL_EN)) {
      const lineStart = src.lastIndexOf('\n', m.index) + 1;
      const lineEnd = src.indexOf('\n', m.index);
      const line = src.slice(lineStart, lineEnd === -1 ? src.length : lineEnd);
      if ([...ALLOWED_LABEL_KEYS].some((key) => line.includes(`${key}:`))) continue;
      report(m[2], m.index);
    }
    continue;
  }
  for (const m of src.matchAll(AM_FIRST)) {
    report(m[3], m.index + m[0].indexOf(m[3]));
  }
  for (const m of src.matchAll(EN_FIRST)) {
    report(m[2], m.index + m[0].indexOf(m[2]));
  }
}

if (violations > 0) {
  console.error(`\n${violations} inline i18n leak(s) found. Move the string into src/labels or fix the English branch.`);
  process.exit(1);
}
console.log('inline i18n check: OK');
