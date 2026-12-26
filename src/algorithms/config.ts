// The algorithms page: the chapters of its cards and its titles; the cards and the
// running example are in data.*.json, the drawings in figures.ts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, Family } from '../doc/types.ts'
import { foundationWords } from '../foundations/page.ts'
import { richText } from '../foundations/math.ts'
import { figures } from './figures.ts'

export const FAMILIES: Family[] = [
  { id: 'analysis', color: '#a9abff', name: ['Analysis', 'Analyse'], line: ['Counting the work before doing it.', 'Compter le travail avant de le faire.'] },
  { id: 'linear', color: '#82e9ff', name: ['Linear structures', 'Structures linéaires'], line: ['One item after another.', 'Un élément après l’autre.'] },
  { id: 'index', color: '#5fe0b5', name: ['Finding by key', 'Retrouver par clé'], line: ['Not looking at everything.', 'Ne pas tout regarder.'] },
  { id: 'sorting', color: '#f2c46d', name: ['Searching and sorting', 'Chercher et trier'], line: ['What order buys.', 'Ce que l’ordre fait gagner.'] },
  { id: 'graphs', color: '#ff8fab', name: ['Graphs', 'Graphes'], line: ['Exploring, ordering, finding the shortest way.', 'Explorer, ordonner, trouver le plus court.'] },
  { id: 'paradigms', color: '#d0a8ff', name: ['Ways of designing', 'Façons de concevoir'], line: ['A few ideas behind most algorithms.', 'Quelques idées derrière la plupart des algorithmes.'] },
  { id: 'strings', color: '#7fb4ff', name: ['Text', 'Texte'], line: ['Finding a word without starting over.', 'Trouver un mot sans tout recommencer.'] },
  { id: 'random', color: '#9fe8c2', name: ['Randomness', 'Hasard'], line: ['Accepting a small chance of error, and knowing its size.', 'Accepter un petit risque d’erreur, et en connaître la taille.'] },
  { id: 'systems', color: '#ffb38a', name: ['Inside a kernel', 'Dans un noyau'], line: ['Memory, pages, timers.', 'Mémoire, pages, minuteurs.'] },
  { id: 'concurrent', color: '#9cf5ff', name: ['Several threads', 'Plusieurs threads'], line: ['Correct in every order.', 'Correct dans tous les ordres.'] },
  { id: 'scheduling', color: '#e6a8d7', name: ['Scheduling', 'Ordonnancement'], line: ['Who runs now.', 'Qui s’exécute maintenant.'] },
  { id: 'engineering', color: '#c5e478', name: ['On a real machine', 'Sur une vraie machine'], line: ['What O(n) does not say.', 'Ce que O(n) ne dit pas.'] },
]

export function algorithmsWords(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return foundationWords(lang, {
    title: t('Choosing an algorithm, and proving it right.', 'Choisir un algorithme, et le prouver correct.'),
    lede: t('A task queue starts as an array and ends up shared between processors. At each step something breaks, and a new structure answers it. Each one comes with its invariant, its cost, and Rust or C that was run.', 'Une file de tâches commence en tableau et finit partagée entre processeurs. À chaque étape quelque chose casse, et une nouvelle structure y répond. Chacune vient avec son invariant, son coût, et du Rust ou du C exécuté.'),
    journeyTitle: t('A task queue, rebuilt step by step', 'Une file de tâches, reconstruite pas à pas'),
    catalogTitle: t('Structures and methods', 'Structures et méthodes'),
    catalogIntro: t('Each card opens on the idea, then gives the exact statement, an example that was checked, its limits and exercises with their answers.', 'Chaque fiche commence par l’idée, puis donne l’énoncé exact, un exemple vérifié, ses limites et des exercices corrigés.'),
  })
}

export const algorithmsConfig: DocConfig = { page: 'algorithms', prefix: 'algo', families: FAMILIES, words: algorithmsWords, rich: richText('algo'), figures }
