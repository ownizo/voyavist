import type { Locale } from './routes';

const en = {
  skip: 'Skip to content',
  nav: { compare: 'Compare', guides: 'Guides', tools: 'Tools', observatory: 'Observatory', about: 'About', menu: 'Menu', quote: 'Compare offers' },
  langName: 'English',
  notice: 'Voyavist is a marketing site for the HelloSafe comparison. We don’t sell insurance.',
  home: {
    title: 'Compare Travel Insurance Online | Voyavist',
    description: 'Compare travel insurance offers for your exact age, country and dates. Offers come live from HelloSafe, and our guides show what we found when we tested real trips.',
    h1: 'Compare travel insurance for your trip',
    lead: 'Not every policy takes every traveller. Enter your real age, country and dates, and see only the offers open to you.',
    formTitle: 'Your trip',
    testTitle: 'Same trip, different age',
    testText: 'We asked for two weeks in the United States for one traveller living in France and changed nothing but the age. This is how many offers came back.',
    testUnit: 'offers',
    testAge: 'Aged {n}',
    testNote: 'HelloSafe offers, 25 December 2026. No cancellation cover.',
    testLink: 'What this means after 65',
    howTitle: 'Who does what',
    how: [
      ['Voyavist', 'Shows the offers and explains the wording. We never ask for your name, your health or your card number.'],
      ['HelloSafe', 'The insurance broker, registered in France (ORIAS 21008038). It provides the offers, sells the policy and takes the payment.'],
      ['The insurer', 'Issues your policy, answers the assistance line and pays claims. Its name is on every offer.']
    ],
    guidesTitle: 'Start with your question',
    guidesText: 'Each guide takes one question, answers it first and shows its sources.',
    allGuides: 'All guides',
    paid: 'How we’re paid: HelloSafe gives us a commission when you buy. You pay the same price as on HelloSafe.'
  },
  compare: {
    title: 'Live travel insurance quotes | Voyavist',
    description: 'Live travel insurance offers for your age, country of residence, destinations and dates. See the medical limit, excess and policy documents before you buy.',
    h1: 'Compare offers for your trip',
    lead: 'Use the traveller’s true age and country of residence. Both decide which policies are open to you.',
    readTitle: 'How to read the results',
    read: [
      ['Order', 'The list opens in the order HelloSafe sends. You can sort by price or by medical limit. We don’t move offers, and nobody pays us for a better place.'],
      ['Price', 'The total for everyone on the form, as HelloSafe quotes it now. The final price is the one on the payment page.'],
      ['Medical costs', 'The most the insurer pays for treatment abroad. For the United States, Canada or Japan we would look at this before the price.'],
      ['Excess', 'The part of a claim you pay yourself.'],
      ['Documents', 'The IPID is a two-page summary. The terms are the contract, and they win if anything differs.']
    ],
    limit: 'The comparison covers the insurers on HelloSafe’s panel, not the whole market.'
  },
  guides: {
    title: 'Travel insurance guides | Voyavist',
    description: 'Practical travel insurance guides, one question each: who can get cover, how to read a policy, what to do when things go wrong, and destinations with their own rules.',
    h1: 'Guides',
    lead: 'One guide per question, with its sources. When a rule changes we update the guide instead of writing a new one.',
    groups: { who: 'Who can be insured', policy: 'Choosing a policy', problem: 'When something goes wrong', place: 'Destinations with rules of their own' }
  },
  guide: {
    updated: 'Updated {date}',
    reviewed: 'Reviewed by {name} on {date}',
    publisher: 'Published by Voyavist',
    checked: 'Sources checked on {date}',
    editor: 'Editor: {name}',
    answer: 'The short answer',
    sources: 'Sources',
    mistake: 'Spotted a mistake? Write to',
    general: 'General information, not advice on your own case. The policy documents always prevail.',
    next: 'Read next',
    cta: 'See who will cover your trip',
    ctaText: 'Live offers for your age, country and dates.',
    ctaButton: 'Compare offers',
    credit: 'Photo:'
  },
  form: {
    residence: 'Where do you live?', destination: 'Where are you going?', addDestination: 'Choose a country', remove: 'Remove', start: 'Leaving', end: 'Coming back', ages: 'Age of each traveller', age: 'Age', addTraveller: 'Add a traveller',
    type: 'Type of insurance', more: 'Cancellation and sports', cancellation: 'Cover cancellation too', tripCost: 'Total cost of the trip, everyone included', sports: 'Cover winter or adventure sports',
    types: { holiday: 'Holiday or business', annual: 'Annual multi-trip', schengen: 'Schengen visa', cancellation: 'Cancellation only', working_holiday: 'Working holiday', study: 'Study or internship', cruise: 'Cruise', mountain: 'Mountain or ski', nomad: 'Remote work abroad' },
    submit: 'Compare offers', loading: 'Asking the insurers. This can take up to 20 seconds.', edit: 'Change trip', sort: 'Sort by', sortDefault: 'HelloSafe’s order', sortPrice: 'Lowest price', sortMedical: 'Highest medical limit',
    found: '{n} offers for your trip', foundOne: '1 offer for your trip', none: 'No offer for this trip', noneText: 'No insurer on HelloSafe’s panel made an offer for these exact details. Trying without cancellation or sports cover can help. A specialist insurer may still cover you.',
    choose: 'Choose this offer', opening: 'Opening HelloSafe', from: 'from', total: 'total', ipid: 'Summary (IPID)', terms: 'Policy terms', excess: 'excess', included: 'Included', actual: 'Actual costs', unlimited: 'Unlimited', see: 'See terms', yours: 'Not shown: check the terms',
    cover: { hospitalFeesAbroad: 'Medical costs abroad', rapatriationAssistance: 'Repatriation', cancelTrip: 'Cancellation', suitcaseInsurance: 'Baggage', privateRc: 'Personal liability' },
    checkoutTitle: 'HelloSafe checkout', checkoutNote: 'You are buying from HelloSafe. Voyavist doesn’t see what you enter here.', newTab: 'Open in a new tab', close: 'Close', showMore: 'Show all offers',
    privacy: 'No name or email needed. Trip details are deleted after 6 hours.',
    errors: { residence: 'Choose the country you live in.', destinations: 'Choose at least one destination.', start: 'Choose a departure date from today onwards.', end: 'The return date must be on or after departure.', ages: 'Enter each traveller’s age, from 0 to 120.', tripCost: 'Enter the total cost of the trip to cover cancellation.', trip: 'HelloSafe couldn’t read these details. Check the dates and countries.', unavailable: 'The offers didn’t load. Try again in a minute.', expired: 'These offers are more than 6 hours old. Run the comparison again.' }
  },
  tools: {
    annual: { title: 'Annual or single trip: your sum', annual: 'Price of the annual policy', max: 'Most days allowed per trip', trips: 'Your trips this year', price: 'Single-trip price', days: 'Days', add: 'Add a trip', remove: 'Remove', empty: 'Enter the annual price and at least one trip.', annualWins: 'The annual policy costs {a} less than separate policies.', singleWins: 'Separate policies cost {a} less.', equal: 'Both cost the same.', tooLong: 'Trips longer than the annual limit: {n}. We added a separate policy for them to the annual side.', note: 'Prices stay in your browser. Compare policies with the same cover.' },
    flight: { title: 'Do EU flight rules apply?', from: 'Your flight leaves from', to: 'and lands in', carrier: 'The airline is based in', eu: 'the EU*', other: 'another country', what: 'What happened', late: 'Arrived 3 hours late or more', short: 'Arrived less than 3 hours late', cancelled: 'Cancelled less than 14 days before', distance: 'Distance to your final destination', d1: 'Up to 1,500 km', d2: '1,500 to 3,500 km', d3: 'Over 3,500 km', cause: 'Reason given', c1: 'Technical, crew or not known', c2: 'Storm, air traffic control or security', check: 'Check',
      no: 'EU rules probably don’t apply to this flight. Flights to or from the UK have similar UK rules. Otherwise look at the airline’s terms and your policy.', yes: 'EU rules may apply. Maximum potential compensation: {a} per person before any applicable reduction. Care obligations depend on the disruption.', care: 'EU rules may apply, but compensation is not usually due. You are still owed food, drink and a hotel if you wait overnight.', note: '*Includes Iceland, Norway and Switzerland. A guide, not a decision. A rerouting may reduce or remove cancellation compensation; some long-haul delays between 3 and 4 hours may qualify for half the displayed maximum. Check the official rules.' }
  },
  about: {
    title: 'About Voyavist: who runs it and how it is paid',
    description: 'Voyavist is a marketing site run by Ownizo that promotes HelloSafe’s travel insurance comparison. How offers are shown, how guides are made, how we are paid.',
    h1: 'About Voyavist'
  },
  editorPage: { title: 'Hugo Gonçalves, editor of Voyavist', description: 'Hugo Gonçalves is the editor of Voyavist. Nearly twenty years in tourism technology, now founder of an insurance agency in Portugal. His role here is editorial.' },
  footer: { run: 'Run by', tax: 'Portuguese tax number', sold: 'Insurance is sold by HELLO SAFE SAS (HelloSafe), broker, ORIAS 21008038. Voyavist is a marketing site, not an insurer or insurance intermediary.', terms: 'Terms', privacy: 'Privacy', editor: 'Our editor', contact: 'Contact' },
  notFound: { title: 'Page not found', text: 'This address doesn’t exist. The guides and the comparison are one click away.' }
};

type UI = typeof en;

const fr: UI = {
  skip: 'Aller au contenu',
  nav: { compare: 'Comparer', guides: 'Guides', tools: 'Outils', observatory: 'Observatoire', about: 'À propos', menu: 'Menu', quote: 'Comparer les offres' },
  langName: 'Français',
  notice: 'Voyavist est un site de marketing pour le comparateur HelloSafe. Nous ne vendons pas d’assurance.',
  home: {
    title: 'Comparateur d’assurance voyage | Voyavist',
    description: 'Comparez les assurances voyage ouvertes à votre âge, votre pays et vos dates. Offres HelloSafe en direct, et des guides fondés sur de vraies recherches.',
    h1: 'Comparez les assurances voyage adaptées à votre séjour',
    lead: 'Tous les contrats n’acceptent pas tous les voyageurs. Indiquez votre âge, votre pays et vos dates, et ne voyez que les offres qui vous sont ouvertes.',
    formTitle: 'Votre voyage',
    testTitle: 'Même voyage, autre âge',
    testText: 'Nous avons demandé deux semaines aux États-Unis pour un voyageur résidant en France, en ne changeant que l’âge. Voici le nombre d’offres reçues.',
    testUnit: 'offres',
    testAge: '{n} ans',
    testNote: 'Offres HelloSafe, 25 décembre 2026. Sans garantie annulation.',
    testLink: 'Ce que cela change après 65 ans',
    howTitle: 'Qui fait quoi',
    how: [
      ['Voyavist', 'Affiche les offres et explique les termes. Nous ne demandons ni votre nom, ni votre état de santé, ni votre carte bancaire.'],
      ['HelloSafe', 'Le courtier en assurance, immatriculé en France (ORIAS 21008038). Il fournit les offres, vend le contrat et encaisse le paiement.'],
      ['L’assureur', 'Émet votre contrat, répond au numéro d’assistance et règle les sinistres. Son nom figure sur chaque offre.']
    ],
    guidesTitle: 'Partez de votre question',
    guidesText: 'Chaque guide traite une question, y répond d’abord et cite ses sources.',
    allGuides: 'Tous les guides',
    paid: 'Notre rémunération : HelloSafe nous verse une commission si vous souscrivez. Vous payez le même prix que chez HelloSafe.'
  },
  compare: {
    title: 'Devis assurance voyage en direct | Voyavist',
    description: 'Offres d’assurance voyage en direct selon votre âge, votre pays de résidence, vos destinations et vos dates. Plafonds, franchise et documents avant achat.',
    h1: 'Comparez les offres pour votre voyage',
    lead: 'Indiquez l’âge et le pays de résidence réels du voyageur. Ce sont eux qui déterminent les contrats accessibles.',
    readTitle: 'Comment lire les résultats',
    read: [
      ['Ordre', 'La liste s’ouvre dans l’ordre transmis par HelloSafe. Vous pouvez trier par prix ou par plafond médical. Nous ne déplaçons aucune offre et personne ne nous paie pour une meilleure place.'],
      ['Prix', 'Le total pour toutes les personnes indiquées, au tarif HelloSafe du moment. Le prix définitif est celui de la page de paiement.'],
      ['Frais médicaux', 'Le maximum pris en charge pour des soins à l’étranger. Pour les États-Unis, le Canada ou le Japon, regardez-le avant le prix.'],
      ['Franchise', 'La part de chaque sinistre qui reste à votre charge.'],
      ['Documents', 'L’IPID est un résumé de deux pages. Les conditions générales sont le contrat : en cas de différence, ce sont elles qui comptent.']
    ],
    limit: 'La comparaison porte sur les assureurs partenaires de HelloSafe, pas sur tout le marché.'
  },
  guides: {
    title: 'Guides de l’assurance voyage | Voyavist',
    description: 'Guides pratiques sur l’assurance voyage, un par question : qui peut s’assurer, comment lire un contrat, que faire en cas de problème, destinations à règles propres.',
    h1: 'Guides',
    lead: 'Un guide par question, avec ses sources. Quand une règle change, nous mettons le guide à jour au lieu d’en écrire un autre.',
    groups: { who: 'Qui peut s’assurer', policy: 'Choisir un contrat', problem: 'Quand ça se passe mal', place: 'Destinations aux règles particulières' }
  },
  guide: {
    updated: 'Mis à jour le {date}',
    reviewed: 'Relu par {name} le {date}',
    publisher: 'Publié par Voyavist',
    checked: 'Sources vérifiées le {date}',
    editor: 'Responsable éditorial : {name}',
    answer: 'En bref',
    sources: 'Sources',
    mistake: 'Une erreur ? Écrivez à',
    general: 'Informations générales, pas un conseil sur votre situation. Les documents du contrat font foi.',
    next: 'À lire ensuite',
    cta: 'Voyez qui peut couvrir votre voyage',
    ctaText: 'Offres en direct selon votre âge, votre pays et vos dates.',
    ctaButton: 'Comparer les offres',
    credit: 'Photo :'
  },
  form: {
    residence: 'Où habitez-vous ?', destination: 'Où allez-vous ?', addDestination: 'Choisir un pays', remove: 'Retirer', start: 'Départ', end: 'Retour', ages: 'Âge de chaque voyageur', age: 'Âge', addTraveller: 'Ajouter un voyageur',
    type: 'Type d’assurance', more: 'Annulation et sports', cancellation: 'Couvrir aussi l’annulation', tripCost: 'Coût total du voyage, toutes personnes comprises', sports: 'Couvrir les sports d’hiver ou d’aventure',
    types: { holiday: 'Vacances ou travail', annual: 'Annuelle multivoyage', schengen: 'Visa Schengen', cancellation: 'Annulation seule', working_holiday: 'PVT', study: 'Études ou stage', cruise: 'Croisière', mountain: 'Montagne ou ski', nomad: 'Télétravail à l’étranger' },
    submit: 'Comparer les offres', loading: 'Nous interrogeons les assureurs. Cela peut prendre 20 secondes.', edit: 'Modifier le voyage', sort: 'Trier par', sortDefault: 'Ordre HelloSafe', sortPrice: 'Prix le plus bas', sortMedical: 'Plafond médical le plus élevé',
    found: '{n} offres pour votre voyage', foundOne: '1 offre pour votre voyage', none: 'Aucune offre pour ce voyage', noneText: 'Aucun assureur partenaire de HelloSafe n’a répondu pour ces informations. Essayez sans annulation ou sans option sports. Un assureur spécialisé peut encore vous couvrir.',
    choose: 'Choisir cette offre', opening: 'Ouverture de HelloSafe', from: 'à partir de', total: 'au total', ipid: 'Résumé (IPID)', terms: 'Conditions générales', excess: 'franchise', included: 'Compris', actual: 'Frais réels', unlimited: 'Illimité', see: 'Voir conditions', yours: 'Non indiqué : voir les conditions',
    cover: { hospitalFeesAbroad: 'Frais médicaux à l’étranger', rapatriationAssistance: 'Rapatriement', cancelTrip: 'Annulation', suitcaseInsurance: 'Bagages', privateRc: 'Responsabilité civile' },
    checkoutTitle: 'Souscription HelloSafe', checkoutNote: 'Vous achetez auprès de HelloSafe. Voyavist ne voit pas ce que vous saisissez ici.', newTab: 'Ouvrir dans un nouvel onglet', close: 'Fermer', showMore: 'Voir toutes les offres',
    privacy: 'Ni nom ni e-mail. Les données du voyage sont supprimées après 6 heures.',
    errors: { residence: 'Choisissez votre pays de résidence.', destinations: 'Choisissez au moins une destination.', start: 'Choisissez une date de départ à partir d’aujourd’hui.', end: 'Le retour doit être le jour du départ ou après.', ages: 'Indiquez l’âge de chaque voyageur, de 0 à 120.', tripCost: 'Indiquez le coût total du voyage pour couvrir l’annulation.', trip: 'HelloSafe n’a pas pu lire ces informations. Vérifiez les dates et les pays.', unavailable: 'Les offres ne se sont pas chargées. Réessayez dans une minute.', expired: 'Ces offres ont plus de 6 heures. Relancez la comparaison.' }
  },
  tools: {
    annual: { title: 'Annuel ou temporaire : votre calcul', annual: 'Prix du contrat annuel', max: 'Durée maximale par voyage (jours)', trips: 'Vos voyages de l’année', price: 'Prix en temporaire', days: 'Jours', add: 'Ajouter un voyage', remove: 'Retirer', empty: 'Indiquez le prix annuel et au moins un voyage.', annualWins: 'Le contrat annuel coûte {a} de moins que des contrats séparés.', singleWins: 'Les contrats séparés coûtent {a} de moins.', equal: 'Le prix est le même.', tooLong: 'Voyages plus longs que la limite annuelle : {n}. Nous avons ajouté leur contrat séparé au coût de l’annuel.', note: 'Les prix restent dans votre navigateur. Comparez des contrats aux garanties équivalentes.' },
    flight: { title: 'Les règles européennes s’appliquent-elles ?', from: 'Votre vol part de', to: 'et arrive dans', carrier: 'La compagnie est basée dans', eu: 'l’UE*', other: 'un autre pays', what: 'Ce qui s’est passé', late: 'Arrivée avec 3 h de retard ou plus', short: 'Arrivée avec moins de 3 h de retard', cancelled: 'Vol annulé moins de 14 jours avant', distance: 'Distance jusqu’à la destination finale', d1: 'Jusqu’à 1 500 km', d2: 'De 1 500 à 3 500 km', d3: 'Plus de 3 500 km', cause: 'Raison donnée', c1: 'Technique, équipage ou inconnue', c2: 'Tempête, contrôle aérien ou sécurité', check: 'Vérifier',
      no: 'Les règles européennes ne semblent pas s’appliquer à ce vol. Le Royaume-Uni a des règles proches pour ses vols. Sinon, voyez les conditions de la compagnie et votre contrat.', yes: 'Les règles européennes peuvent s’appliquer. Indemnité maximale possible : {a} par personne avant réduction éventuelle. La prise en charge dépend de la perturbation.', care: 'Les règles européennes peuvent s’appliquer, mais l’indemnité n’est en général pas due. Repas, boissons et hôtel en cas d’attente de nuit restent dus.', note: '*Y compris l’Islande, la Norvège et la Suisse. Une indication, pas une décision. Un réacheminement peut réduire ou supprimer l’indemnité en cas d’annulation ; certains retards long-courriers de 3 à 4 h peuvent être indemnisés à la moitié du maximum affiché. Consultez les règles officielles.' }
  },
  about: {
    title: 'À propos de Voyavist : qui, comment, rémunération',
    description: 'Voyavist est un site de marketing exploité par Ownizo qui fait la promotion du comparateur HelloSafe. Affichage des offres, rédaction des guides, rémunération.',
    h1: 'À propos de Voyavist'
  },
  editorPage: { title: 'Hugo Gonçalves, responsable éditorial de Voyavist', description: 'Hugo Gonçalves est le responsable éditorial de Voyavist. Près de vingt ans dans la technologie du tourisme, fondateur d’une agence d’assurance au Portugal.' },
  footer: { run: 'Exploité par', tax: 'N° fiscal portugais', sold: 'Les assurances sont vendues par HELLO SAFE SAS (HelloSafe), courtier, ORIAS 21008038. Voyavist est un site de marketing, ni assureur ni intermédiaire d’assurance.', terms: 'Conditions', privacy: 'Confidentialité', editor: 'Notre responsable éditorial', contact: 'Contact' },
  notFound: { title: 'Page introuvable', text: 'Cette adresse n’existe pas. Les guides et le comparateur sont à un clic.' }
};

export const UI_TEXT: Record<Locale, UI> = { en, fr };
export const t = (l: Locale) => UI_TEXT[l];
export type { UI };
