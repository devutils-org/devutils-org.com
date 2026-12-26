// The research-methodology page: the chapters of its cards and its titles; the cards and the
// running example are in data.*.json, the drawings in figures.ts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, Family } from '../doc/types.ts'
import { foundationWords } from '../foundations/page.ts'
import { richText } from '../foundations/math.ts'
import { figures } from './figures.ts'

export const FAMILIES: Family[] = [
  { id: 'process', color: '#a9abff', name: ['The scientific process', 'La démarche scientifique'], line: ['A question that can be answered “no”.', 'Une question à laquelle on peut répondre « non ».'] },
  { id: 'reading', color: '#82e9ff', name: ['Reading papers', 'Lire des articles'], line: ['What is claimed, and what is shown.', 'Ce qui est affirmé, et ce qui est montré.'] },
  { id: 'design', color: '#5fe0b5', name: ['Designing an experiment', 'Concevoir une expérience'], line: ['Changing one thing at a time.', 'Ne changer qu’une chose à la fois.'] },
  { id: 'measurement', color: '#f2c46d', name: ['Measuring systems', 'Mesurer des systèmes'], line: ['The machine never sits still.', 'La machine ne tient jamais en place.'] },
  { id: 'statistics', color: '#ff8fab', name: ['Statistics of an experiment', 'Statistiques d’une expérience'], line: ['How large, and how sure.', 'De combien, et avec quelle certitude.'] },
  { id: 'fairness', color: '#d0a8ff', name: ['Fair benchmarks', 'Bancs d’essai équitables'], line: ['Giving every candidate its chance.', 'Donner sa chance à chaque candidat.'] },
  { id: 'reproducibility', color: '#7fb4ff', name: ['Reproducibility', 'Reproductibilité'], line: ['Someone else, another day, the same answer.', 'Quelqu’un d’autre, un autre jour, la même réponse.'] },
  { id: 'publishing', color: '#9fe8c2', name: ['Publishing', 'Publier'], line: ['Writing it so that it can be questioned.', 'L’écrire pour qu’on puisse le contester.'] },
  { id: 'ethics', color: '#ffb38a', name: ['Integrity', 'Intégrité'], line: ['What one owes the reader.', 'Ce qu’on doit au lecteur.'] },
  { id: 'systems-research', color: '#9cf5ff', name: ['Research in systems', 'Recherche en systèmes'], line: ['How the field backs its claims.', 'Comment le domaine étaye ce qu’il avance.'] },
]

export function researchWords(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return foundationWords(lang, {
    title: t('From “it is faster” to a result others can check.', 'De « c’est plus rapide » à un résultat vérifiable.'),
    lede: t('When does a scheduling strategy improve interactive latency without costing too much throughput? The question looks simple. Answering it properly takes a hypothesis, a protocol, honest statistics and a file someone else can rerun.', 'Dans quelles conditions une stratégie d’ordonnancement améliore-t-elle la latence interactive sans trop coûter en débit ? La question a l’air simple. Y répondre correctement demande une hypothèse, un protocole, des statistiques honnêtes et de quoi tout refaire.'),
    journeyTitle: t('One question, up to the paper', 'Une question, jusqu’à l’article'),
    catalogTitle: t('Method, step by step', 'La méthode, étape par étape'),
    catalogIntro: t('Each card opens on the idea, then gives the exact statement, an example that was checked, its limits and exercises with their answers.', 'Chaque fiche commence par l’idée, puis donne l’énoncé exact, un exemple vérifié, ses limites et des exercices corrigés.'),
  })
}

export const researchConfig: DocConfig = { page: 'research-methodology', prefix: 'res', families: FAMILIES, words: researchWords, rich: richText('res'), figures }
