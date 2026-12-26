// The mathematics page: the chapters of its cards and its titles; the cards and the
// running example are in data.*.json, the drawings in figures.ts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, Family } from '../doc/types.ts'
import { foundationWords } from '../foundations/page.ts'
import { richText } from '../foundations/math.ts'
import { figures } from './figures.ts'

export const FAMILIES: Family[] = [
  { id: 'logic', color: '#a9abff', name: ['Logic and proofs', 'Logique et preuves'], line: ['Knowing that something is true, and why.', 'Savoir qu’une chose est vraie, et pourquoi.'] },
  { id: 'sets', color: '#82e9ff', name: ['Sets, functions, relations', 'Ensembles, fonctions, relations'], line: ['The vocabulary of everything else.', 'Le vocabulaire de tout le reste.'] },
  { id: 'numbers', color: '#5fe0b5', name: ['Numbers and their representation', 'Nombres et représentation'], line: ['What a machine keeps of a number.', 'Ce qu’une machine garde d’un nombre.'] },
  { id: 'discrete', color: '#f2c46d', name: ['Counting', 'Dénombrer'], line: ['How many cases, how many steps.', 'Combien de cas, combien d’étapes.'] },
  { id: 'boolean', color: '#d0a8ff', name: ['Boolean algebra', 'Algèbre booléenne'], line: ['Computing with true and false.', 'Calculer avec vrai et faux.'] },
  { id: 'graphs', color: '#ff8fab', name: ['Graphs', 'Graphes'], line: ['Things, and what links them.', 'Des choses, et ce qui les relie.'] },
  { id: 'linear', color: '#7fb4ff', name: ['Linear algebra', 'Algèbre linéaire'], line: ['Many numbers handled as one object.', 'Beaucoup de nombres traités comme un seul objet.'] },
  { id: 'calculus', color: '#9fe8c2', name: ['Calculus and numerical analysis', 'Analyse et calcul numérique'], line: ['How things change, and what rounding does to it.', 'Comment les choses varient, et ce qu’en fait l’arrondi.'] },
  { id: 'probability', color: '#ffb38a', name: ['Probability', 'Probabilités'], line: ['Reasoning about what is not certain.', 'Raisonner sur ce qui n’est pas certain.'] },
  { id: 'statistics', color: '#9cf5ff', name: ['Statistics', 'Statistiques'], line: ['What a sample says, and what it does not.', 'Ce que dit un échantillon, et ce qu’il ne dit pas.'] },
  { id: 'optimization', color: '#e6a8d7', name: ['Optimization', 'Optimisation'], line: ['The best choice under constraints.', 'Le meilleur choix sous contraintes.'] },
  { id: 'information', color: '#c5e478', name: ['Information theory', 'Théorie de l’information'], line: ['How much a message really says.', 'Ce qu’un message dit vraiment.'] },
  { id: 'queues', color: '#f7a072', name: ['Queues', 'Files d’attente'], line: ['Why waiting explodes before 100%.', 'Pourquoi l’attente explose avant 100 %.'] },
]

export function mathematicsWords(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return foundationWords(lang, {
    title: t('Reasoning about programs, with proof.', 'Raisonner sur les programmes, preuves à l’appui.'),
    lede: t('A scheduler is measured: a few tasks, their dependencies, their waits. Making sense of it takes logic, graphs, probability and statistics. Here is that mathematics, starting from the measurements and coming back to them.', 'On mesure un ordonnanceur : quelques tâches, leurs dépendances, leurs attentes. En tirer du sens demande de la logique, des graphes, des probabilités et des statistiques. Voici ces mathématiques, en partant des mesures et en y revenant.'),
    journeyTitle: t('One latency measurement, all the way through', 'Une mesure de latence, de bout en bout'),
    catalogTitle: t('The tools, one by one', 'Les outils, un par un'),
    catalogIntro: t('Each card opens on the idea, then gives the exact statement, an example that was checked, its limits and exercises with their answers.', 'Chaque fiche commence par l’idée, puis donne l’énoncé exact, un exemple vérifié, ses limites et des exercices corrigés.'),
  })
}

export const mathematicsConfig: DocConfig = { page: 'mathematics', prefix: 'math', families: FAMILIES, words: mathematicsWords, rich: richText('math'), figures }
