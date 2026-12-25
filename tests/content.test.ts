import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GUIDE_KEYS, GUIDE_SLUGS, LOCALES, PAGE_PATHS } from '../src/routes.ts';
import { resolveHref } from '../src/lib/links.ts';

const read = (l: string, k: keyof typeof GUIDE_SLUGS) => readFileSync(`src/content/guides/${l}/${GUIDE_SLUGS[k][l as 'en' | 'fr']}.md`, 'utf8');
const files = LOCALES.flatMap((l) => GUIDE_KEYS.map((k) => ({ l, k, text: read(l, k) })));
const body = (s: string) => s.split(/^---$/m).slice(2).join('---');

test('every guide exists once per language, with the right key', () => {
  for (const l of LOCALES) assert.equal(readdirSync(`src/content/guides/${l}`).length, GUIDE_KEYS.length);
  for (const { l, k, text } of files) assert.match(text, new RegExp(`locale: ${l}\\nkey: ${k}\\n`));
});
test('the site stays small: 40 pages at most', () => {
  assert.ok((Object.keys(PAGE_PATHS).length + GUIDE_KEYS.length) * LOCALES.length <= 40);
});
test('internal links resolve', () => {
  for (const { l, text } of files) for (const m of text.matchAll(/\]\(((?:guide|page):[^)]+)\)/g)) assert.doesNotThrow(() => resolveHref(m[1], l));
});
test('titles and descriptions are unique', () => {
  for (const field of ['title', 'seoTitle', 'description']) {
    const values = files.map((f) => f.text.match(new RegExp(`^${field}: (.+)$`, 'm'))![1]);
    assert.equal(new Set(values).size, values.length, field);
  }
});
test('no paragraph is repeated across guides', () => {
  const seen = new Map<string, string>();
  for (const { l, k, text } of files)
    for (const p of body(text).split(/\n\s*\n/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length > 12)) {
      assert.ok(!seen.has(p), `${l}/${k} repeats ${seen.get(p)}: ${p.slice(0, 80)}`);
      seen.set(p, `${l}/${k}`);
    }
});
test('counts quoted in the guides match the test file', () => {
  const data = JSON.parse(readFileSync('public/data/availability-test-2026-12-25.json', 'utf8'));
  const [us] = data.tests;
  for (const [age, n] of Object.entries(us.residence_FR)) {
    assert.match(read('en', 'after-65'), new RegExp(`\\| ${age} \\| ${n} \\| ${us.residence_GB[age]} \\|`));
    assert.match(read('fr', 'after-65'), new RegExp(`\\| ${age} ans \\| ${n} \\|`));
  }
});
