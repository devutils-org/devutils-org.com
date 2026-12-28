// The testing page: every kind of software test, far beyond unit and
// end-to-end tests. Its families, the map of what a test proves and every
// sentence of the page; the cards and the running story are in data.*.json.

import type { Lang } from '../i18n.ts'
import { RELATED, type Manual } from '../doc/manual.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'foundations', color: '#a9abff', name: ['Foundations', 'Fondements'], line: ['What a test is, and what makes one good.', 'Ce qu’est un test, et ce qui en fait un bon.'] },
  { id: 'scope', color: '#82e9ff', name: ['By scope', 'Par portée'], line: ['How much of the system one test runs.', 'Quelle part du système un test fait tourner.'] },
  { id: 'techniques', color: '#5fe0b5', name: ['Techniques', 'Techniques'], line: ['The ways of testing most people never heard of.', 'Les façons de tester que peu de gens connaissent.'] },
  { id: 'quality', color: '#f2c46d', name: ['Qualities checked', 'Qualités vérifiées'], line: ['Beyond “does it work”: fast, accessible, secure, sturdy.', 'Au-delà de « ça marche » : rapide, accessible, sûr, robuste.'] },
  { id: 'practices', color: '#d0a8ff', name: ['Practices', 'Pratiques'], line: ['How teams write, run and keep their tests.', 'Comment les équipes écrivent, lancent et gardent leurs tests.'] },
  { id: 'ai', color: '#ff8fab', name: ['Testing and AI', 'Tests et IA'], line: ['The more code is generated, the more tests you need to trust it.', 'Plus le code est généré, plus il faut de tests pour lui faire confiance.'] },
]

export function testingWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Testing, far beyond unit and end-to-end.', 'Les tests, bien au-delà de l’unitaire et de l’end-to-end.'),
    lede: t('Contracts, properties, mutations, fuzzing, load, accessibility, chaos, code written by an AI: there is a test for each way of going wrong. First the life of a bug and the nets that catch it, then each kind of test, with what it catches, what it misses and an example in TypeScript.', 'Contrats, propriétés, mutations, fuzzing, charge, accessibilité, chaos, code écrit par une IA : à chaque façon de mal tourner, son test. D’abord la vie d’un bug et les filets qui l’attrapent, puis chaque type de test, avec ce qu’il attrape, ce qu’il laisse passer et un exemple en TypeScript.'),
    journeyTitle: t('The life of a bug', 'La vie d’un bug'),
  }
}

export const testingConfig: DocConfig = { page: 'testing', prefix: 'card', families: FAMILIES, words: testingWords }

export const testingManual: Manual = {
  story: ['The life of a bug', 'La vie d’un bug'],
  items: ['kinds of test and practices', 'types de test et pratiques'],
  parts: [
    ['problem', ['What it catches', 'Ce que ça attrape']],
    ['how', ['How it works', 'Fonctionnement']],
    ['example', ['Example', 'Exemple']],
    ['ideas', ['Key points', 'L’essentiel']],
    ['limits', ['What it misses', 'Ce que ça laisse passer']],
    ['belief', ['Common belief', 'Idée reçue']],
    ['practice', ['In practice', 'Dans la pratique']],
    ['landmarks', ['Landmarks', 'Repères']],
    ...RELATED,
  ],
}
