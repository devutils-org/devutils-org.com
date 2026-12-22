// The testing page: every kind of software test, far beyond unit and
// end-to-end tests. Its families, the map of what a test proves and every
// sentence of the page; the cards and the running story are in data.*.json.

import type { Lang } from '../i18n.ts'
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
    lede: t('Most people know unit tests and end-to-end tests. Testing is much wider: contracts, properties, mutations, fuzzing, load, accessibility, chaos, and tests that decide whether code written by an AI can be trusted. First the life of a bug and the nets that catch it, then a card per kind of test: what it catches, what it misses, and an example in TypeScript.', 'On connaît surtout les tests unitaires et les tests end-to-end. Le test est bien plus large : contrats, propriétés, mutations, fuzzing, charge, accessibilité, chaos, et des tests qui décident si l’on peut faire confiance à du code écrit par une IA. D’abord la vie d’un bug et les filets qui l’attrapent, puis une fiche par type de test : ce qu’il attrape, ce qu’il laisse passer, et un exemple en TypeScript.'),
    journeyTitle: t('The life of a bug', 'La vie d’un bug'),
    catalogTitle: t('Every kind of test', 'Tous les tests'),
    catalogIntro: t('One card per kind of test or practice, by family: what it is, what it catches, how it works, an example in TypeScript, its limits, and what it is linked to — here and on the Code architecture page.', 'Une fiche par type de test ou pratique, par famille : ce que c’est, ce que ça attrape, comment ça marche, un exemple en TypeScript, ses limites, et ce à quoi c’est lié — ici et sur la page Architecture du code.'),
    focus: t('What it catches', 'Ce que ça attrape'),
    avoid: t('Limits', 'Limites'),
    code: t('Example', 'Exemple'),
    inside: t('How it works', 'Comment ça marche'),
    numbers: t('Landmarks', 'Repères'),
    links: t('Linked to', 'Lié à'),
    xref: t('On the Code architecture page', 'Sur la page Architecture du code'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Tests at work', 'Tests en jeu'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}

export const testingConfig: DocConfig = { page: 'testing', prefix: 'card', families: FAMILIES, words: testingWords }
