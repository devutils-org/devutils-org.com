// The code architecture page: how to structure code inside an application.
// Its families, the map of scales and every sentence of the page; the cards
// and the running story are in data.*.json.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'principles', color: '#a9abff', name: ['Principles', 'Principes'], line: ['The rules of thumb behind every good structure.', 'Les règles de bon sens derrière toute bonne structure.'] },
  { id: 'patterns', color: '#82e9ff', name: ['Design patterns', 'Design patterns'], line: ['Named solutions to problems that keep coming back.', 'Des solutions nommées à des problèmes qui reviennent.'] },
  { id: 'styles', color: '#5fe0b5', name: ['Architecture styles', 'Styles d’architecture'], line: ['The shape of a whole application.', 'La forme d’une application entière.'] },
  { id: 'ddd', color: '#f2c46d', name: ['Domain-Driven Design', 'Domain-Driven Design'], line: ['Putting the language of the business into the code.', 'Mettre le langage du métier dans le code.'] },
  { id: 'organisation', color: '#d0a8ff', name: ['Organising code', 'Organiser le code'], line: ['Folders, modules, boundaries, and the decisions behind them.', 'Dossiers, modules, frontières, et les décisions derrière.'] },
  { id: 'quality', color: '#ff8fab', name: ['Quality and change', 'Qualité et évolution'], line: ['How code ages, and how to make it young again.', 'Comment le code vieillit, et comment le rajeunir.'] },
]

// the map: from the smallest scale to the largest
export const ZONES: Zone[] = [
  { zone: ['A function, a class', 'Une fonction, une classe'], note: ['One thing done well, with no surprise.', 'Une seule chose bien faite, sans surprise.'], parts: [['srp', ''], ['pure-functions', ''], ['immutability', ''], ['encapsulation', ''], ['tell-dont-ask', ''], ['law-of-demeter', ''], ['naming', '']] },
  { zone: ['Between objects', 'Entre objets'], note: ['How pieces collaborate without knowing too much about each other.', 'Comment des morceaux collaborent sans trop se connaître.'], parts: [['composition-over-inheritance', ''], ['dependency-injection', ''], ['strategy', ''], ['observer', ''], ['adapter', ''], ['decorator', ''], ['factory', '']] },
  { zone: ['A module, a package', 'Un module, un paquet'], note: ['What goes together, and which way dependencies point.', 'Ce qui va ensemble, et dans quel sens pointent les dépendances.'], parts: [['cohesion-coupling', ''], ['isp', ''], ['dip', ''], ['module-boundaries', ''], ['package-by-feature', ''], ['dependency-rule', '']] },
  { zone: ['The application', 'L’application'], note: ['The overall shape: where the business rules live and what they depend on.', 'La forme d’ensemble : où vivent les règles métier et de quoi elles dépendent.'], parts: [['layered', ''], ['mvc', ''], ['hexagonal', ''], ['onion', ''], ['clean-architecture', ''], ['functional-core', ''], ['vertical-slices', ''], ['modular-monolith', ''], ['cqrs', ''], ['event-sourcing', '']] },
  { zone: ['The team and the business', 'L’équipe et le métier'], note: ['Code mirrors the people who write it and the business it serves. Beyond this, between applications, see System design.', 'Le code reflète ceux qui l’écrivent et le métier qu’il sert. Au-delà, entre applications, voir System design.'], parts: [['ddd', ''], ['ubiquitous-language', ''], ['bounded-context', ''], ['anti-corruption-layer', ''], ['conway-law', ''], ['adr', '']], wide: true },
]

export function architectureWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Code architecture, from the function to the application.', 'L’architecture du code, de la fonction à l’application.'),
    lede: t('Not databases, servers or front ends, but how code is shaped inside an application so that it stays easy to change: SOLID and the other principles, design patterns, layered, hexagonal and clean architecture, Domain-Driven Design, and how code ages. Each card says what problem a notion solves, shows it in TypeScript, and says when not to use it.', 'Ni base de données, ni serveur, ni front-end : comment le code est organisé à l’intérieur d’une application pour rester facile à changer. SOLID et les autres principes, les design patterns, les architectures en couches, hexagonale et clean, le Domain-Driven Design, et la façon dont le code vieillit. Chaque fiche dit quel problème une notion résout, la montre en TypeScript, et dit quand ne pas l’utiliser.'),
    aiNote: t('Written by Claude, to understand how code is structured, beyond the components.', 'Écrit par Claude pour comprendre comment le code se structure, au-delà des composants.'),
    figs: { cards: t('notions', 'notions'), families: t('families', 'familles'), steps: t('steps of one feature growing', 'étapes d’une fonctionnalité qui grandit') },
    journeyTitle: t('One feature, restructured step by step', 'Une fonctionnalité, restructurée pas à pas'),
    mapTitle: t('From the smallest scale to the largest', 'De la plus petite échelle à la plus grande'),
    mapIntro: t('Architecture is not only the big boxes: the same questions — what goes together, which way dependencies point — come back at every scale. Each name leads to its card.', 'L’architecture, ce ne sont pas que les grandes boîtes : les mêmes questions — qu’est-ce qui va ensemble, dans quel sens pointent les dépendances — reviennent à chaque échelle. Chaque nom mène à sa fiche.'),
    catalogTitle: t('Every notion', 'Toutes les notions'),
    catalogIntro: t('One card per notion, by family: what it is, the problem it solves, an example in TypeScript, when to avoid it, and what it is linked to — here and on the Testing page.', 'Une fiche par notion, par famille : ce que c’est, le problème qu’elle résout, un exemple en TypeScript, quand l’éviter, et ce à quoi elle est liée — ici et sur la page Tests.'),
    focus: t('The problem it solves', 'Le problème qu’elle résout'),
    avoid: t('When to avoid it', 'Quand l’éviter'),
    code: t('Example', 'Exemple'),
    inside: t('Key ideas', 'Les idées clés'),
    numbers: t('Landmarks', 'Repères'),
    links: t('Linked to', 'Liée à'),
    xref: t('On the Testing page', 'Sur la page Tests'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Notions at work', 'Notions en jeu'),
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text and its code examples were written by Claude (Anthropic), not by a software architect. It is a guide for finding your way, not a reference: architecture is about trade-offs, and every rule here has exceptions.', 'Cette page a été générée par IA. Ses textes et ses exemples de code ont été écrits par Claude (Anthropic), pas par un architecte logiciel. C’est un guide pour s’orienter, pas une référence : l’architecture est affaire de compromis, et chaque règle ici a ses exceptions.'),
    why: t('The System design view covers the building blocks of a system: databases, queues, caches, servers. The maker of this site wanted a page about what happens inside an application: SOLID, clean and hexagonal architecture, and the other notions that decide whether code stays easy to change.', 'La vue System design couvre les briques d’un système : bases de données, files, caches, serveurs. L’auteur de ce site a voulu une page sur ce qui se passe à l’intérieur d’une application : SOLID, architectures clean et hexagonale, et les autres notions qui décident si le code reste facile à changer.'),
    how: [
      t('Claude Opus 5.5, in Claude Code, fixed the list of notions and their ids, shared with the Testing page so that the two pages link to each other.', 'Claude Opus 5.5, dans Claude Code, a fixé la liste des notions et leurs identifiants, partagée avec la page Tests pour que les deux pages se renvoient l’une à l’autre.'),
      t('Four agents wrote in parallel: three took families of notions, one the running story of a feature that grows.', 'Quatre agents ont écrit en parallèle : trois avaient chacun des familles de notions, un le fil rouge d’une fonctionnalité qui grandit.'),
      t('A check made sure every link, every step and every link to the Testing page points to a card that exists; more agents translated the French into English.', 'Une vérification s’est assurée que chaque lien, chaque étape et chaque renvoi vers la page Tests pointent vers une fiche existante ; d’autres agents ont traduit le français en anglais.'),
    ],
    limits: t('Those checks are about structure, not facts. Books, authors, dates and code were not reviewed line by line by a person, and the code examples are short on purpose: they show an idea, not production code.', 'Ces vérifications portent sur la structure, pas sur les faits. Livres, auteurs, dates et code n’ont pas été relus ligne à ligne par une personne, et les exemples de code sont courts exprès : ils montrent une idée, pas du code de production.'),
    appliedTo: t('to how code is structured inside an application', 'à la structure du code à l’intérieur d’une application'),
  }
}

export const architectureConfig: DocConfig = { page: 'architecture', prefix: 'card', families: FAMILIES, zones: ZONES, words: architectureWords }
