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
test('the editorial queue sets the ceiling: 45 new topics after the first 11', () => {
  assert.ok(GUIDE_KEYS.length <= 11 + 45);
});
test('no guide is a template of another: headings and wording differ', () => {
  const norm = (t: string) => t.toLowerCase().replace(/\(guide:[^)]*\)|https?:\S+/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ');
  for (const lang of LOCALES) {
    const own = files.filter((f) => f.l === lang).map((f) => {
      const w = norm(body(f.text));
      return { k: f.k, heads: [...body(f.text).matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].trim().toLowerCase()), grams: new Set(w.slice(0, -5).map((_, i) => w.slice(i, i + 6).join(' '))) };
    });
    own.forEach((a, i) => own.slice(i + 1).forEach((b) => {
      const same = a.heads.filter((h) => b.heads.includes(h));
      assert.ok(same.length <= 1, `${lang}: ${a.k} and ${b.k} share headings: ${same.join(' / ')}`);
      const share = [...a.grams].filter((g) => b.grams.has(g)).length / Math.min(a.grams.size, b.grams.size);
      assert.ok(share < 0.04, `${lang}: ${a.k} and ${b.k} share ${(share * 100).toFixed(1)}% of their wording`);
    }));
  }
});
test('dates are real and not in the future', () => {
  for (const { l, k, text } of files) {
    const [p, u] = ['published', 'updated'].map((f) => text.match(new RegExp(`^${f}: (\\d{4}-\\d{2}-\\d{2})$`, 'm'))![1]);
    assert.ok(p <= u && Date.parse(u) <= Date.now(), `${l}/${k}`);
  }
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
