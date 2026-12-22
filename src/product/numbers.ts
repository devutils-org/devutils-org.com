// The job in figures: each one with its source, its year and who was asked.
// All the pages were opened on 22 December 2026. Most surveys ask product
// people as a whole; almost none asks Product Owners alone, and the page says so.

import type { Lang } from '../i18n.ts'

type T = readonly [en: string, fr: string]
interface Fact { n: T; text: T; source: string; who: T; url: string }

// average gross yearly pay in France, fixed and variable, in thousands of euros
const PAY: { years: T; po: number; pm: number }[] = [
  { years: ['0 to 2 years', '0 à 2 ans'], po: 47, pm: 51 },
  { years: ['3 to 5 years', '3 à 5 ans'], po: 52, pm: 60 },
  { years: ['6 to 9 years', '6 à 9 ans'], po: 64, pm: 70 },
  { years: ['10 years and more', '10 ans et plus'], po: 67, pm: 74 },
]

const FOCUS = 'https://www.productfocus.com/wp/wp-content/uploads/2026/03/Product-Focus-Industry-Survey-Report-2026.pdf'
const focusWho: T = ['2026, 677 product people, 83% in Europe', '2026, 677 personnes du produit, 83 % en Europe']

const GROUPS: { title: T; facts: Fact[] }[] = [
  {
    title: ['What the days are like', 'À quoi ressemblent les journées'],
    facts: [
      { n: ['56%', '56 %'], text: ['spend most of their time on discovery, requirements and following the build; 25% on strategy, 19% on launches and sales support.', 'passent l’essentiel de leur temps sur l’exploration, les besoins et le suivi de la réalisation ; 25 % sur la stratégie, 19 % sur les lancements et l’appui à la vente.'], source: 'Product Focus', who: focusWho, url: FOCUS },
      { n: ['60%', '60 %'], text: ['are often disrupted by unplanned work.', 'voient souvent leur agenda bousculé par l’imprévu.'], source: 'Product Focus', who: focusWho, url: FOCUS },
      { n: ['71%', '71 %'], text: ['say they do not spend enough time with customers.', 'disent ne pas passer assez de temps avec les clients.'], source: 'Product Focus', who: focusWho, url: FOCUS },
      { n: ['81%', '81 %'], text: ['had no engineer in their last customer interview. That is the easiest door to push when you are one.', 'n’avaient aucun ingénieur dans leur dernier entretien client. C’est la porte la plus facile à pousser quand on en est un.'], source: 'Product Talk', who: ['2022, 1,999 answers, 78 countries', '2022, 1 999 réponses, 78 pays'], url: 'https://www.producttalk.org/adoption-of-discovery-habits/' },
    ],
  },
  {
    title: ['How often the idea was right', 'Combien de fois l’idée était bonne'],
    facts: [
      { n: ['1 in 3', '1 sur 3'], text: ['At Microsoft, about a third of the ideas tested improved the measure they were built for. A third changed nothing, a third made it worse.', 'Chez Microsoft, environ un tiers des idées testées amélioraient la mesure visée. Un tiers ne changeait rien, un tiers la dégradait.'], source: 'Kohavi et al.', who: ['2009, Microsoft’s own experiments', '2009, expériences internes de Microsoft'], url: 'https://ai.stanford.edu/~ronnyk/ExPThinkWeek2009Public.pdf' },
      { n: ['12%', '12 %'], text: ['of experiments clearly improve their main measure. These are products already well tuned: a new one has more room.', 'des expériences améliorent nettement leur mesure principale. Il s’agit de produits déjà bien réglés : un produit neuf a plus de marge.'], source: 'Optimizely', who: ['2018 to 2026, 173,000 experiments by its customers', '2018 à 2026, 173 000 expériences de ses clients'], url: 'https://www.optimizely.com/field-notes/top-10-takeaways-from-running-127000-experiments' },
      { n: ['80%', '80 %'], text: ['of features are rarely or never used. The company sells tools against this problem, and only counts the features its customers chose to follow.', 'des fonctionnalités servent rarement ou jamais. L’entreprise vend des outils contre ce problème, et ne compte que les fonctionnalités que ses clients ont choisi de suivre.'], source: 'Pendo', who: ['2019, 615 subscriptions', '2019, 615 abonnements'], url: 'https://go.pendo.io/rs/185-LQW-370/images/2019%20Feature%20Adoption%20Report%20Digital.pdf' },
    ],
  },
  {
    title: ['Getting in', 'Y entrer'],
    facts: [
      { n: ['53%', '53 %'], text: ['describe their background as technical. It is their own description, not a count of former developers.', 'décrivent leur parcours comme technique. C’est leur propre description, pas un décompte d’anciens développeurs.'], source: 'Product Focus', who: focusWho, url: FOCUS },
      { n: ['7%', '7 %'], text: ['of American Product Managers held a software engineering job just before. The direct jump is rare.', 'des Product Managers américains étaient ingénieurs logiciel juste avant. Le saut direct est rare.'], source: 'Crustdata', who: ['2026, 1,000 public profiles, United States', '2026, 1 000 profils publics, États-Unis'], url: 'https://crustdata.com/tools/career-paths/product-manager' },
      { n: ['+10%', '+10 %'], text: ['Product Manager adverts in Europe in one year, but 8% fewer for juniors.', 'd’annonces de Product Manager en Europe en un an, mais 8 % de moins pour les juniors.'], source: 'Mind the Product', who: ['2026, European Economic Area', '2026, Espace économique européen'], url: 'https://www.mindtheproduct.com/pm-jobs-report-2026-in-review' },
      { n: ['45%', '45 %'], text: ['of product people who answered in France are women, against 14% in engineering.', 'des personnes du produit ayant répondu en France sont des femmes, contre 14 % côté technique.'], source: 'The Product Crew', who: ['2026, 2,936 answers', '2026, 2 936 réponses'], url: 'https://www.blogdumoderateur.com/salaires-tech-2026-comparer-remuneration/' },
    ],
  },
  {
    title: ['With AI', 'Avec l’IA'],
    facts: [
      { n: ['86%', '86 %'], text: ['of Product Managers think deciding what to build matters more than ever.', 'des Product Managers pensent que décider quoi construire compte plus que jamais.'], source: 'Atlassian', who: ['2027 edition, 1,000 product people', 'édition 2027, 1 000 personnes du produit'], url: 'https://www.atlassian.com/sop' },
      { n: ['↓', '↓'], text: ['When a team is not centred on its users, adopting AI lowers its performance. Faster in the wrong direction.', 'Quand une équipe n’est pas centrée sur ses utilisateurs, adopter l’IA fait baisser ses résultats. Plus vite, dans la mauvaise direction.'], source: 'DORA', who: ['2025, nearly 5,000 answers, statistical model', '2025, près de 5 000 réponses, modèle statistique'], url: 'https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf' },
    ],
  },
]

const html = String.raw
export function numbersSection(lang: Lang) {
  const i = lang === 'fr' ? 1 : 0
  const t = (en: string, fr: string) => (i ? fr : en)
  const max = 80
  const bar = (who: string, k: number, cls: string) => `<div class="po-bar ${cls}"><span>${who}</span><i style="--w:${((k / max) * 100).toFixed(1)}%" aria-hidden="true"></i><b>${t(`€${k}k`, `${k} k€`)}</b></div>`
  const src = (name: string, who: string, url: string) => `<small><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>, ${who}</small>`
  return html`<section class="sec-chapter" id="numbers" aria-labelledby="numbers-title">
    <div class="sec-head"><h2 id="numbers-title">${t('The job in figures', 'Le métier en chiffres')}</h2><p>${t('Nearly every survey asks product people as a whole, Product Owners and Product Managers together. Those who answer chose to. Read them as directions, not as exact measurements.', 'Presque toutes les enquêtes interrogent les gens du produit dans leur ensemble, Product Owners et Product Managers confondus. Et ceux qui répondent l’ont choisi. À lire comme des tendances, pas comme des mesures exactes.')}</p></div>
    <div class="po-pay">
      <h3>${t('Pay in France', 'Le salaire en France')}</h3>
      <div class="po-bars">${PAY.map((p) => `<div><h4>${p.years[i]}</h4>${bar('Product Owner', p.po, 'is-po')}${bar('Product Manager', p.pm, '')}</div>`).join('')}</div>
      <p>${t('Average gross yearly pay, fixed and variable.', 'Salaire annuel brut moyen, fixe et variable.')} ${src('The Product Crew', t('2025, 1,641 product people', '2025, 1 641 personnes du produit'), 'https://www.blogdumoderateur.com/salaire-tech-product-design-data-2025-comparez-remuneration/')}. ${t('Another source, counting only fixed pay in the Paris region, puts Product Owners between €40k and €90k, €60k on average.', 'Une autre source, qui ne compte que le fixe en région parisienne, place les Product Owners entre 40 et 90 k€, 60 k€ en moyenne.')} ${src('Michael Page', t('2027 salary guide', 'grille 2027'), 'https://www.michaelpage.fr/grilles-de-salaires/technology/applicatifs-et-produits-product-owner')}.</p>
    </div>
    <div class="po-facts">${GROUPS.map((g) => `<div><h3>${g.title[i]}</h3><dl>${g.facts.map((f) => `<div><dt>${f.n[i]}</dt><dd>${f.text[i]} ${src(f.source, f.who[i], f.url)}</dd></div>`).join('')}</dl></div>`).join('')}</div>
    <p class="po-note">${t('You will often read that “64% of features are rarely or never used”. The figure comes from a 2002 talk about', 'On lit souvent que « 64 % des fonctionnalités ne servent jamais ou presque ». Le chiffre vient d’une conférence de 2002 portant sur')} <a href="https://mountaingoatsoftware.com/blog/are-64-of-features-really-rarely-or-never-used" target="_blank" rel="noopener noreferrer">${t('four in-house applications', 'quatre applications internes')}</a>. ${t('And no reliable figure was found on the number of Product Owner jobs in France.', 'Et aucun chiffre fiable n’a été trouvé sur le nombre de postes de Product Owner en France.')}</p>
  </section>`
}
