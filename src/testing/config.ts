// The testing page: every kind of software test, far beyond unit and
// end-to-end tests. Its families, the map of what a test proves and every
// sentence of the page; the cards and the running story are in data.*.json.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'foundations', color: '#a9abff', name: ['Foundations', 'Fondements'], line: ['What a test is, and what makes one good.', 'Ce qu’est un test, et ce qui en fait un bon.'] },
  { id: 'scope', color: '#82e9ff', name: ['By scope', 'Par portée'], line: ['How much of the system one test runs.', 'Quelle part du système un test fait tourner.'] },
  { id: 'techniques', color: '#5fe0b5', name: ['Techniques', 'Techniques'], line: ['The ways of testing most people never heard of.', 'Les façons de tester que peu de gens connaissent.'] },
  { id: 'quality', color: '#f2c46d', name: ['Qualities checked', 'Qualités vérifiées'], line: ['Beyond “does it work”: fast, accessible, secure, sturdy.', 'Au-delà de « ça marche » : rapide, accessible, sûr, robuste.'] },
  { id: 'practices', color: '#d0a8ff', name: ['Practices', 'Pratiques'], line: ['How teams write, run and keep their tests.', 'Comment les équipes écrivent, lancent et gardent leurs tests.'] },
  { id: 'ai', color: '#ff8fab', name: ['Testing and AI', 'Tests et IA'], line: ['The more code is generated, the more tests you need to trust it.', 'Plus le code est généré, plus il faut de tests pour lui faire confiance.'] },
]

// the map: what a test proves
export const ZONES: Zone[] = [
  { zone: ['The code does what I think', 'Le code fait ce que je crois'], note: ['Fast, many, run at every save.', 'Rapides, nombreux, lancés à chaque sauvegarde.'], parts: [['static-analysis', ''], ['unit', ''], ['parametrized', ''], ['property-based', ''], ['test-doubles', ''], ['tdd', '']] },
  { zone: ['The pieces fit together', 'Les morceaux s’assemblent'], note: ['Real database, real network, other teams’ services.', 'Vraie base, vrai réseau, services des autres équipes.'], parts: [['integration', ''], ['component', ''], ['contract', ''], ['api-tests', '']] },
  { zone: ['The user gets to the end', 'L’utilisateur arrive au bout'], note: ['Through the real interface, as a person would.', 'Par la vraie interface, comme le ferait une personne.'], parts: [['e2e', ''], ['acceptance', ''], ['smoke', ''], ['visual-regression', ''], ['accessibility-testing', '']] },
  { zone: ['It holds under load and failure', 'Ça tient sous la charge et la panne'], note: ['Speed, endurance, and what happens when something breaks.', 'Vitesse, endurance, et ce qui se passe quand quelque chose casse.'], parts: [['performance', ''], ['load-testing', ''], ['stress-soak', ''], ['chaos-engineering', ''], ['test-in-production', '']] },
  { zone: ['The tests themselves are good', 'Les tests eux-mêmes sont bons'], note: ['Coverage says what ran, not what was checked.', 'La couverture dit ce qui a tourné, pas ce qui a été vérifié.'], parts: [['coverage', ''], ['mutation', ''], ['flaky-tests', ''], ['test-maintenance', '']] },
  { zone: ['Unknown or generated code', 'Le code inconnu ou généré'], note: ['Legacy code, inputs nobody thought of, code an AI wrote.', 'Du code legacy, des entrées auxquelles personne n’a pensé, du code écrit par une IA.'], parts: [['characterization', ''], ['approval', ''], ['fuzzing', ''], ['tests-as-spec', ''], ['verify-ai-code', ''], ['llm-evals', '']] },
]

export function testingWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Testing, far beyond unit and end-to-end.', 'Les tests, bien au-delà de l’unitaire et de l’end-to-end.'),
    lede: t('Most people know unit tests and end-to-end tests. Testing is much wider: contracts, properties, mutations, fuzzing, load, accessibility, chaos, and tests that decide whether code written by an AI can be trusted. First the life of a bug and the nets that catch it, then a card per kind of test: what it catches, what it misses, and an example in TypeScript.', 'On connaît surtout les tests unitaires et les tests end-to-end. Le test est bien plus large : contrats, propriétés, mutations, fuzzing, charge, accessibilité, chaos, et des tests qui décident si l’on peut faire confiance à du code écrit par une IA. D’abord la vie d’un bug et les filets qui l’attrapent, puis une fiche par type de test : ce qu’il attrape, ce qu’il laisse passer, et un exemple en TypeScript.'),
    aiNote: t('Written by Claude, to see everything testing covers.', 'Écrit par Claude pour voir tout ce que recouvrent les tests.'),
    figs: { cards: t('kinds of test and practices', 'types de tests et pratiques'), families: t('families', 'familles'), steps: t('steps in the life of a bug', 'étapes dans la vie d’un bug') },
    journeyTitle: t('The life of a bug', 'La vie d’un bug'),
    mapTitle: t('What a test proves', 'Ce qu’un test prouve'),
    mapIntro: t('Choose a test by the question it answers, not by its name. Each name leads to its card.', 'On choisit un test par la question à laquelle il répond, pas par son nom. Chaque nom mène à sa fiche.'),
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
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text and its code examples were written by Claude (Anthropic), not by a test engineer. It is a guide for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes et ses exemples de code ont été écrits par Claude (Anthropic), pas par un ingénieur en test. C’est un guide pour s’orienter, pas une référence.'),
    why: t('The maker of this site heard Robert C. Martin (“Uncle Bob”, author of Clean Code) argue that in the age of AI, testing deserves far more effort, so that generated code can be trusted. Testing is much wider than unit and end-to-end tests, and most of it is rarely taught: this page lays it all out.', 'L’auteur de ce site a entendu Robert C. Martin (« Uncle Bob », l’auteur de Clean Code) défendre qu’à l’ère de l’IA, il faut mettre bien plus d’effort dans les tests pour pouvoir faire confiance au code généré. Le test est bien plus large que l’unitaire et l’end-to-end, et la plupart de ses notions sont rarement enseignées : cette page les met toutes à plat.'),
    how: [
      t('Claude Opus 5.5, in Claude Code, fixed the list of tests and practices and their ids, shared with the Code architecture page so that the two pages link to each other.', 'Claude Opus 5.5, dans Claude Code, a fixé la liste des tests et des pratiques et leurs identifiants, partagée avec la page Architecture du code pour que les deux pages se renvoient l’une à l’autre.'),
      t('Four agents wrote in parallel: three took families of cards, one the life of a bug.', 'Quatre agents ont écrit en parallèle : trois avaient chacun des familles de fiches, un la vie d’un bug.'),
      t('A check made sure every link, every step and every link to the Code architecture page points to a card that exists; more agents translated the French into English.', 'Une vérification s’est assurée que chaque lien, chaque étape et chaque renvoi vers la page Architecture du code pointent vers une fiche existante ; d’autres agents ont traduit le français en anglais.'),
    ],
    limits: t('Those checks are about structure, not facts. Tools, books, dates and code were not reviewed line by line by a person, and the code examples are short on purpose: they show an idea, not a full test suite.', 'Ces vérifications portent sur la structure, pas sur les faits. Outils, livres, dates et code n’ont pas été relus ligne à ligne par une personne, et les exemples de code sont courts exprès : ils montrent une idée, pas une suite de tests complète.'),
    appliedTo: t('to software testing', 'aux tests logiciels'),
  }
}

export const testingConfig: DocConfig = { page: 'testing', prefix: 'card', families: FAMILIES, zones: ZONES, words: testingWords }
