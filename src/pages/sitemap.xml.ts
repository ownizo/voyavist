import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { GUIDE_KEYS, LOCALES, PAGE_PATHS, guidePath, type Locale, type PageKey } from '../routes';
import { LEGAL_UPDATED } from '../site';
import { abs } from '../lib/seo';

/** One sitemap for the whole site. lastmod appears only where a real date exists. */
export const GET: APIRoute = async () => {
  const guides = await getCollection('guides');
  const groups: { paths: Record<Locale, string>; date: (l: Locale) => string | undefined }[] = [
    ...(Object.keys(PAGE_PATHS) as PageKey[]).map((k) => ({ paths: PAGE_PATHS[k], date: () => (k === 'terms' || k === 'privacy' ? LEGAL_UPDATED[k] : undefined) })),
    ...GUIDE_KEYS.map((k) => ({ paths: { en: guidePath('en', k), fr: guidePath('fr', k) }, date: (l: Locale) => guides.find((g) => g.data.key === k && g.data.locale === l)?.data.updated.toISOString().slice(0, 10) }))
  ];
  const urls = groups.flatMap(({ paths, date }) =>
    LOCALES.map((l) => {
      const alt = [...LOCALES.map((x) => [x, paths[x]]), ['x-default', paths.en]].map(([h, p]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${abs(p)}"/>`).join('');
      const d = date(l);
      return `<url><loc>${abs(paths[l])}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}${alt}</url>`;
    })
  );
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
