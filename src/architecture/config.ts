// The code architecture page: how to structure code inside an application.
// Its families, the map of scales and every sentence of the page; the cards
// and the running story are in data.*.json.

import type { Lang } from '../i18n.ts'
import { RELATED, type Manual } from '../doc/manual.ts'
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
    lede: t('How code is shaped inside an application so that it stays easy to change: principles, design patterns, layered and hexagonal architecture, Domain-Driven Design. For each notion, the problem it solves, an example in TypeScript, and when to do without it.', 'Comment organiser le code d’une application pour qu’il reste facile à changer : principes, design patterns, architectures en couches et hexagonale, Domain-Driven Design. Pour chaque notion, le problème qu’elle résout, un exemple en TypeScript et les cas où s’en passer.'),
    journeyTitle: t('One feature, restructured step by step', 'Une fonctionnalité, restructurée pas à pas'),
  }
}

export const architectureConfig: DocConfig = { page: 'architecture', prefix: 'card', families: FAMILIES, words: architectureWords }

export const architectureManual: Manual = {
  story: ['A feature, step by step', 'Une fonctionnalité, pas à pas'],
  items: ['notions', 'notions'],
  parts: [
    ['problem', ['The problem', 'Le problème']],
    ['how', ['How it works', 'Fonctionnement']],
    ['example', ['Example', 'Exemple']],
    ['ideas', ['Key points', 'L’essentiel']],
    ['limits', ['When to do without it', 'Quand s’en passer']],
    ['belief', ['Common belief', 'Idée reçue']],
    ['practice', ['In practice', 'Dans la pratique']],
    ['landmarks', ['Landmarks', 'Repères']],
    ...RELATED,
  ],
}
