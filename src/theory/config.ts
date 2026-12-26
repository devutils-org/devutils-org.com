// The theoretical-cs page: the chapters of its cards and its titles; the cards and the
// running example are in data.*.json, the drawings in figures.ts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, Family } from '../doc/types.ts'
import { foundationWords } from '../foundations/page.ts'
import { richText } from '../foundations/math.ts'
import { figures } from './figures.ts'

export const FAMILIES: Family[] = [
  { id: 'languages', color: '#a9abff', name: ['Formal languages', 'Langages formels'], line: ['A problem, written as a set of strings.', 'Un problème, écrit comme un ensemble de chaînes.'] },
  { id: 'finite', color: '#82e9ff', name: ['Finite automata', 'Automates finis'], line: ['Machines with a fixed amount of memory.', 'Des machines à mémoire fixe.'] },
  { id: 'context-free', color: '#5fe0b5', name: ['Grammars and stacks', 'Grammaires et piles'], line: ['Recognizing what nests.', 'Reconnaître ce qui s’emboîte.'] },
  { id: 'models', color: '#f2c46d', name: ['Models of computation', 'Modèles de calcul'], line: ['Several definitions of “compute”, one power.', 'Plusieurs définitions de « calculer », une même puissance.'] },
  { id: 'computability', color: '#ff8fab', name: ['Computability', 'Calculabilité'], line: ['The questions no program settles.', 'Les questions qu’aucun programme ne tranche.'] },
  { id: 'complexity', color: '#d0a8ff', name: ['Complexity', 'Complexité'], line: ['What can be computed in reasonable time.', 'Ce qui se calcule en un temps raisonnable.'] },
  { id: 'logic', color: '#7fb4ff', name: ['Logic and computation', 'Logique et calcul'], line: ['Truth, proof, and what decides them.', 'La vérité, la preuve, et ce qui les décide.'] },
  { id: 'types', color: '#9fe8c2', name: ['Types and semantics', 'Types et sémantique'], line: ['What a program means, before it runs.', 'Ce que veut dire un programme, avant de tourner.'] },
  { id: 'parallel', color: '#ffb38a', name: ['Parallel and distributed', 'Parallèle et réparti'], line: ['When there is no single “now”.', 'Quand il n’y a plus un seul « maintenant ».'] },
]

export function theoryWords(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return foundationWords(lang, {
    title: t('What a machine can and cannot compute.', 'Ce qu’une machine peut calculer, et ce qu’elle ne peut pas.'),
    lede: t('Checking a string is easy, until the machine doing it runs out of memory. From there, each chapter gives it a little more power, up to the question no program can answer.', 'Valider une chaîne est facile, jusqu’à ce que la machine manque de mémoire. De là, chaque chapitre lui donne un peu plus de pouvoir, jusqu’à la question à laquelle aucun programme ne peut répondre.'),
    journeyTitle: t('From a string to the limits of computing', 'D’une chaîne aux limites du calcul'),
    catalogTitle: t('Models, limits, proofs', 'Modèles, limites, preuves'),
    catalogIntro: t('Each card opens on the idea, then gives the exact statement, an example that was checked, its limits and exercises with their answers.', 'Chaque fiche commence par l’idée, puis donne l’énoncé exact, un exemple vérifié, ses limites et des exercices corrigés.'),
  })
}

export const theoryConfig: DocConfig = { page: 'theoretical-cs', prefix: 'tcs', families: FAMILIES, words: theoryWords, rich: richText('tcs'), figures }
