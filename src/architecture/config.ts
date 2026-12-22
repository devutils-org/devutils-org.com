// The code architecture page: how to structure code inside an application.
// Its families, the map of scales and every sentence of the page; the cards
// and the running story are in data.*.json.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'principles', color: '#a9abff', name: ['Principles', 'Principes'], line: ['The rules of thumb behind every good structure.', 'Les règles de bon sens derrière toute bonne structure.'] },
  { id: 'patterns', color: '#82e9ff', name: ['Design patterns', 'Design patterns'], line: ['Named solutions to problems that keep coming back.', 'Des solutions nommées à des problèmes qui reviennent.'] },
  { id: 'styles', color: '#5fe0b5', name: ['Architecture styles', 'Styles d’architecture'], line: ['The shape of a whole application.', 'La forme d’une application entière.'] },
  { id: 'ddd', color: '#f2c46d', name: ['Domain-Driven Design', 'Domain-Driven Design'], line: ['Putting the language of the business into the code.', 'Mettre le langage du métier dans le code.'] },
  { id: 'organisation', color: '#d0a8ff', name: ['Organising code', 'Organiser le code'], line: ['Folders, modules, boundaries, and the decisions behind them.', 'Dossiers, modules, frontières, et les décisions derrière.'] },
  { id: 'quality', color: '#ff8fab', name: ['Quality and change', 'Qualité et évolution'], line: ['How code ages, and how to make it young again.', 'Comment le code vieillit, et comment le rajeunir.'] },
]

export function architectureWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Code architecture, from the function to the application.', 'L’architecture du code, de la fonction à l’application.'),
    lede: t('Not databases, servers or front ends, but how code is shaped inside an application so that it stays easy to change: SOLID and the other principles, design patterns, layered, hexagonal and clean architecture, Domain-Driven Design, and how code ages. Each card says what problem a notion solves, shows it in TypeScript, and says when not to use it.', 'Ni base de données, ni serveur, ni front-end : comment le code est organisé à l’intérieur d’une application pour rester facile à changer. SOLID et les autres principes, les design patterns, les architectures en couches, hexagonale et clean, le Domain-Driven Design, et la façon dont le code vieillit. Chaque fiche dit quel problème une notion résout, la montre en TypeScript, et dit quand ne pas l’utiliser.'),
    journeyTitle: t('One feature, restructured step by step', 'Une fonctionnalité, restructurée pas à pas'),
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
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}

export const architectureConfig: DocConfig = { page: 'architecture', prefix: 'card', families: FAMILIES, words: architectureWords }
