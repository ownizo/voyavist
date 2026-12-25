import { GUIDE_SLUGS, PAGE_PATHS, guidePath, pagePath, type GuideKey, type Locale, type PageKey } from '../routes.ts';

/** Resolves "guide:schengen", "page:compare?destinations=TR" to the path in the given language. Throws on unknown keys, so a broken link fails the build. */
export function resolveHref(href: string, locale: Locale): string {
  const m = href.match(/^(guide|page):([a-z0-9-]+)(.*)$/);
  if (!m) return href;
  const [, kind, key, rest] = m;
  if (kind === 'guide' && key in GUIDE_SLUGS) return guidePath(locale, key as GuideKey) + rest;
  if (kind === 'page' && key in PAGE_PATHS) return pagePath(locale, key as PageKey) + rest;
  throw new Error(`Unknown link target "${href}"`);
}

export function remarkSiteLinks() {
  return (tree: any, file: any) => {
    const locale: Locale = /[\\/]fr[\\/][^\\/]+\.md$/.test(String(file.path ?? file.history?.[0] ?? '')) ? 'fr' : 'en';
    const walk = (n: any) => {
      if (n.type === 'link') n.url = resolveHref(n.url, locale);
      n.children?.forEach(walk);
    };
    walk(tree);
  };
}

/** Same resolution on raw Markdown, with absolute URLs (MCP server and llms.txt). */
export const absoluteMarkdown = (md: string, locale: Locale, origin: string) =>
  md.replace(/\]\(((?:guide|page):[^)\s]+|\/[^)\s]*)\)/g, (_, href: string) => `](${origin}${resolveHref(href, locale)})`);

/** French typography: no line break before : ; ? ! % € » or after «. */
export const fr = (s: string) => s.replace(/ ([:;?!%€»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (\d{3})(?!\d)/g, '$1\u202f$2');
export function remarkFrench() {
  return (tree: any, file: any) => {
    if (!/[\\/]fr[\\/][^\\/]+\.md$/.test(String(file.path ?? file.history?.[0] ?? ''))) return;
    const walk = (n: any) => {
      if (n.type === 'text') n.value = fr(n.value);
      n.children?.forEach(walk);
    };
    walk(tree);
  };
}

/** Typographic quotes for English titles and summaries (the article body goes through smartypants). */
export const en = (s: string) => s.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’');
export const typo = (s: string, l: Locale) => (l === 'fr' ? fr(s) : en(s));
