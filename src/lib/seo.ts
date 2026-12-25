import { EDITOR, OPERATOR, SITE } from '../site';
import { pagePath, type Locale } from '../routes';

export const abs = (path: string) => SITE.url + (path === '/' ? '/' : path);
export const orgId = `${SITE.url}/#organization`;
export const organization = {
  '@type': 'Organization', '@id': orgId, name: SITE.name, url: SITE.url, email: SITE.email,
  logo: `${SITE.url}/icon-512.png?v=3`, legalName: OPERATOR.name, taxID: OPERATOR.taxId,
  address: { '@type': 'PostalAddress', streetAddress: 'Av. do Atlântico 16, Esc. 5.07', postalCode: '1990-019', addressLocality: 'Lisboa', addressCountry: 'PT' }
};
export const person = (l: Locale) => ({ '@type': 'Person', '@id': `${SITE.url}/#editor`, name: EDITOR.name, url: abs(pagePath(l, 'editor')), image: SITE.url + EDITOR.photo, sameAs: [EDITOR.linkedin, EDITOR.professional] });
export const breadcrumbs = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })) });
export const longDate = (d: Date | string, l: Locale) => new Intl.DateTimeFormat(l === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d));
