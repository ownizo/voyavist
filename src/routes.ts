export const LOCALES = ['en', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];
export const INTL: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR' };

export type PageKey = 'home' | 'compare' | 'guides' | 'about' | 'editor' | 'terms' | 'privacy' | 'tools' | 'observatory' | 'eligibility' | 'cards' | 'requirements' | 'activities' | 'cancelcalc' | 'claims';
export const PAGE_PATHS: Record<PageKey, Record<Locale, string>> = {
  tools: { en: '/travel-tools', fr: '/fr/outils-voyage' },
  observatory: { en: '/observatory', fr: '/fr/observatoire' },
  eligibility: { en: '/travel-tools/insurance-eligibility', fr: '/fr/outils-voyage/eligibilite-assurance' },
  cards: { en: '/travel-tools/bank-card-cover', fr: '/fr/outils-voyage/comparateur-carte-bancaire' },
  requirements: { en: '/travel-tools/insurance-requirements', fr: '/fr/outils-voyage/assurance-obligatoire' },
  activities: { en: '/travel-tools/sports-cover', fr: '/fr/outils-voyage/garanties-sports' },
  cancelcalc: { en: '/travel-tools/cancellation-calculator', fr: '/fr/outils-voyage/calcul-annulation' },
  claims: { en: '/travel-tools/claim-checklist', fr: '/fr/outils-voyage/dossier-sinistre' },
  home: { en: '/', fr: '/fr' },
  compare: { en: '/compare', fr: '/fr/comparer' },
  guides: { en: '/guides', fr: '/fr/guides' },
  about: { en: '/about', fr: '/fr/a-propos' },
  editor: { en: '/hugo-goncalves', fr: '/fr/hugo-goncalves' },
  terms: { en: '/terms', fr: '/fr/conditions' },
  privacy: { en: '/privacy', fr: '/fr/confidentialite' }
};

/** The full list of guides. One guide per question; add a line here only for a question no guide answers yet. */
export const GUIDE_SLUGS = {
  'after-65': { en: 'travel-insurance-after-65', fr: 'assurance-voyage-apres-65-ans' },
  medical: { en: 'declaring-a-medical-condition', fr: 'declarer-un-probleme-de-sante' },
  annual: { en: 'annual-or-single-trip', fr: 'contrat-annuel-ou-temporaire' },
  abroad: { en: 'insurance-when-already-abroad', fr: 's-assurer-une-fois-parti' },
  schengen: { en: 'schengen-visa-insurance', fr: 'assurance-visa-schengen' },
  cancellation: { en: 'what-cancellation-cover-pays', fr: 'ce-que-paie-la-garantie-annulation' },
  card: { en: 'bank-card-or-policy', fr: 'carte-bancaire-ou-contrat' },
  ski: { en: 'ski-and-mountain-cover', fr: 'assurance-ski-et-montagne' },
  'adventure-sports': { en: 'adventure-activities-cover', fr: 'assurance-plongee-trek-sports' },
  'two-policies': { en: 'two-travel-insurance-policies', fr: 'deux-assurances-voyage' },
  flights: { en: 'delayed-or-missed-flight', fr: 'vol-retarde-ou-manque' },
  australia: { en: 'travel-insurance-australia', fr: 'assurance-voyage-australie-pvt' },
  turkey: { en: 'travel-insurance-turkey', fr: 'assurance-voyage-turquie' }
} satisfies Record<string, Record<Locale, string>>;
export type GuideKey = keyof typeof GUIDE_SLUGS;
export const GUIDE_KEYS = Object.keys(GUIDE_SLUGS) as GuideKey[];

export const guidePath = (locale: Locale, key: GuideKey) => `${PAGE_PATHS.guides[locale]}/${GUIDE_SLUGS[key][locale]}`;
export const pagePath = (locale: Locale, key: PageKey) => PAGE_PATHS[key][locale];
