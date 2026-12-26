// The formal-methods page: the chapters of its cards and its titles; the cards and the
// running example are in data.*.json, the drawings in figures.ts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, Family } from '../doc/types.ts'
import { foundationWords } from '../foundations/page.ts'
import { richText } from '../foundations/math.ts'
import { figures } from './figures.ts'

export const FAMILIES: Family[] = [
  { id: 'logic', color: '#a9abff', name: ['Logic to start from', 'La logique de départ'], line: ['A formula, and the worlds where it holds.', 'Une formule, et les mondes où elle est vraie.'] },
  { id: 'specification', color: '#82e9ff', name: ['Specifying', 'Spécifier'], line: ['Saying what, before how.', 'Dire quoi, avant comment.'] },
  { id: 'programs', color: '#5fe0b5', name: ['Proving programs', 'Prouver des programmes'], line: ['True before, true after.', 'Vrai avant, vrai après.'] },
  { id: 'transitions', color: '#f2c46d', name: ['Transition systems', 'Systèmes de transitions'], line: ['Every order things can happen in.', 'Tous les ordres possibles.'] },
  { id: 'temporal', color: '#ff8fab', name: ['Properties over time', 'Propriétés dans le temps'], line: ['Nothing bad, and something good in the end.', 'Rien de mauvais, et quelque chose de bon à la fin.'] },
  { id: 'model-checking', color: '#d0a8ff', name: ['Model checking', 'Model checking'], line: ['Visiting every state.', 'Visiter tous les états.'] },
  { id: 'solvers', color: '#7fb4ff', name: ['SAT and SMT', 'SAT et SMT'], line: ['Leaving the search to a solver.', 'Laisser la recherche à un solveur.'] },
  { id: 'static', color: '#9fe8c2', name: ['Static analysis', 'Analyse statique'], line: ['Learning about a program without running it.', 'Apprendre d’un programme sans l’exécuter.'] },
  { id: 'proof', color: '#ffb38a', name: ['Proof assistants', 'Assistants de preuve'], line: ['A proof a small program checks.', 'Une preuve vérifiée par un petit programme.'] },
  { id: 'languages', color: '#9cf5ff', name: ['Specification languages', 'Langages de spécification'], line: ['TLA+, Alloy, and how to choose.', 'TLA+, Alloy, et comment choisir.'] },
  { id: 'systems', color: '#e6a8d7', name: ['Hardware and systems', 'Matériel et systèmes'], line: ['Where it is really used.', 'Là où ça sert vraiment.'] },
  { id: 'combining', color: '#c5e478', name: ['Combining', 'Combiner'], line: ['What each technique guarantees.', 'Ce que garantit chaque technique.'] },
]

export function formalWords(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return foundationWords(lang, {
    title: t('Saying what must be true, and checking it.', 'Dire ce qui doit être vrai, et le vérifier.'),
    lede: t('Two producers and a consumer share a bounded queue. All its tests pass, and it is wrong. A model of a few lines finds the order of events that breaks it; the rest of the page explains how, and what such a proof is worth.', 'Deux producteurs et un consommateur partagent une file bornée. Tous ses tests passent, et elle est fausse. Un modèle de quelques lignes trouve l’ordre d’événements qui la casse ; le reste de la page explique comment, et ce que vaut une telle preuve.'),
    journeyTitle: t('A bounded queue, from bug to proof', 'Une file bornée, du bug à la preuve'),
    catalogTitle: t('Specifying, checking, proving', 'Spécifier, vérifier, prouver'),
    catalogIntro: t('Each card opens on the idea, then gives the exact statement, an example that was checked, its limits and exercises with their answers.', 'Chaque fiche commence par l’idée, puis donne l’énoncé exact, un exemple vérifié, ses limites et des exercices corrigés.'),
  })
}

export const formalConfig: DocConfig = { page: 'formal-methods', prefix: 'fm', families: FAMILIES, words: formalWords, rich: richText('fm'), figures }
