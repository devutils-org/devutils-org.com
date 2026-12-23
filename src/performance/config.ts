// The performance engineering page: the families of its cards and every
// sentence of the page; the cards and the running story are in data.*.json.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'foundations', color: '#a9abff', name: ['Foundations', 'Fondements'], line: ['Why things slow down, before any tool.', 'Pourquoi ça ralentit, avant tout outil.'] },
  { id: 'methods', color: '#82e9ff', name: ['Methods', 'Méthodes'], line: ['How to look without going round in circles.', 'Comment chercher sans tourner en rond.'] },
  { id: 'resources', color: '#5fe0b5', name: ['What runs short', 'Ce qui vient à manquer'], line: ['How each resource gives itself away.', 'À quoi se reconnaît chaque ressource quand elle manque.'] },
  { id: 'tools', color: '#f2c46d', name: ['Tools', 'Outils'], line: ['What each one shows, and what it does not.', 'Ce que chacun montre, et ce qu’il ne montre pas.'] },
  { id: 'improve', color: '#d0a8ff', name: ['Making it faster', 'Rendre plus rapide'], line: ['Once the cause is known.', 'Une fois la cause connue.'] },
  { id: 'prove', color: '#ff8fab', name: ['Proving it', 'Le prouver'], line: ['Measuring without fooling yourself.', 'Mesurer sans se mentir.'] },
]

export function performanceWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Finding out why it is slow.', 'Trouver pourquoi c’est lent.'),
    lede: t('Performance engineering is an investigation: a complaint, measurements, a cause, a fix, and the proof that it worked. Here are three, measured for real, then what you need to lead your own.', 'La performance est une enquête : une plainte, des mesures, une cause, une correction, et la preuve que ça a marché. En voici trois, mesurées pour de vrai, puis de quoi mener les siennes.'),
    journeyTitle: t('Three investigations', 'Trois enquêtes'),
    catalogTitle: t('Methods, tools and traps', 'Méthodes, outils et pièges'),
    catalogIntro: t('To be opened when needed. The methods owe much to Brendan Gregg and his book <i>Systems Performance</i>, the reference on the subject.', 'À ouvrir au besoin. Les méthodes doivent beaucoup à Brendan Gregg et à son livre <i>Systems Performance</i>, la référence sur le sujet.'),
    focus: t('What it is for', 'À quoi ça sert'),
    avoid: t('Watch out', 'Attention'),
    code: t('In practice', 'En pratique'),
    inside: t('Step by step', 'Pas à pas'),
    numbers: t('Landmarks', 'Repères'),
    links: t('Linked to', 'Lié à'),
    xref: t('Elsewhere in the library', 'Ailleurs dans la bibliothèque'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Notions at work', 'Notions en jeu'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}

export const performanceConfig: DocConfig = { page: 'performance', prefix: 'perf', families: FAMILIES, words: performanceWords }
