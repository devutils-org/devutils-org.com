// Where to start in the scientific foundations: the stages of the common trunk, in
// order, then the ways that leave it. A card is named "page:id". No card comes before
// one it needs (src/roadmap/roadmap.test.ts).

import type { T } from '../doc/types.ts'
import type { FoundationPage } from '../foundations/list.ts'

export interface Stage {
  id: string
  // the page it is mostly read on
  page: FoundationPage
  name: T
  // what it is for
  why: T
  cards: string[]
  // what one can do before going on
  done: T
  // the stages to finish before this one
  after: string[]
}

export const STAGES: Stage[] = [
  {
    id: 'words', page: 'mathematics', after: [],
    name: ['The vocabulary', 'Le vocabulaire'],
    why: ['The words and signs every other page uses: “for all”, set, function, proof by induction.', 'Les mots et les signes que toutes les autres pages emploient : « pour tout », ensemble, fonction, preuve par récurrence.'],
    cards: ['mathematics:propositions', 'mathematics:quantifiers', 'mathematics:sets', 'mathematics:functions', 'mathematics:relations-orders', 'mathematics:proof-methods', 'mathematics:induction', 'mathematics:bases', 'mathematics:logarithms'],
    done: ['You can negate a sentence with “for all” in it, and write a short proof by induction without looking at the card.', 'On sait nier une phrase qui contient « pour tout », et écrire une courte preuve par récurrence sans regarder la fiche.'],
  },
  {
    id: 'first-algorithms', page: 'algorithms', after: ['words'],
    name: ['The first algorithms', 'Les premiers algorithmes'],
    why: ['The mathematics starts to serve: counting steps, showing that a loop is right, choosing where to keep data.', 'Les mathématiques commencent à servir : compter les étapes, montrer qu’une boucle est juste, choisir où ranger les données.'],
    cards: ['algorithms:asymptotic', 'algorithms:correctness-invariants', 'algorithms:arrays-lists', 'algorithms:stacks-queues', 'algorithms:binary-search', 'mathematics:recurrences', 'algorithms:recurrences-master', 'algorithms:comparison-sorts', 'mathematics:graphs', 'mathematics:trees', 'algorithms:heaps', 'algorithms:graph-traversal'],
    done: ['You can write a binary search, say why it is right, and say how much longer it takes when the data doubles.', 'On sait écrire une recherche binaire, dire pourquoi elle est juste, et combien elle coûte de plus quand les données doublent.'],
  },
  {
    id: 'chance', page: 'mathematics', after: ['words', 'first-algorithms'],
    name: ['Chance', 'Le hasard'],
    why: ['A hash table, a waiting time and a measurement all depend on chance. This stage says how to compute with it.', 'Une table de hachage, un temps d’attente et une mesure dépendent tous du hasard. Cette étape dit comment calculer avec lui.'],
    cards: ['mathematics:conditional-bayes', 'mathematics:random-variables', 'mathematics:modular-arithmetic', 'algorithms:amortized', 'algorithms:hash-tables', 'mathematics:limits-integrals', 'mathematics:distributions', 'mathematics:quantiles-tails', 'mathematics:limit-theorems', 'mathematics:confidence-intervals'],
    done: ['You can explain why an average hides the slowest requests, and what a confidence interval does and does not say.', 'On sait expliquer pourquoi une moyenne cache les requêtes les plus lentes, et ce que dit, ou non, un intervalle de confiance.'],
  },
  {
    id: 'measure', page: 'research-methodology', after: ['words', 'first-algorithms', 'chance'],
    name: ['Measuring', 'Mesurer'],
    why: ['Saying “this version is faster” in a way that someone else can check.', 'Dire « cette version est plus rapide » d’une façon que quelqu’un d’autre peut vérifier.'],
    cards: ['research-methodology:question-hypothesis', 'research-methodology:variables-baseline', 'research-methodology:randomization-repetition', 'research-methodology:clocks-overhead', 'research-methodology:machine-noise', 'research-methodology:raw-data-variability', 'algorithms:measuring', 'mathematics:bootstrap', 'research-methodology:effect-size-intervals'],
    done: ['You can compare two programs, give the size of the difference with its interval, and say what could have fooled you.', 'On sait comparer deux programmes, donner l’écart avec son intervalle, et dire ce qui aurait pu tromper.'],
  },
  {
    id: 'computable', page: 'theoretical-cs', after: ['words', 'first-algorithms'],
    name: ['What a machine can compute', 'Ce qu’une machine peut calculer'],
    why: ['Some problems have no program, others have none that is known to be fast. Better to recognise them before looking for one.', 'Certains problèmes n’ont aucun programme, d’autres aucun qu’on sache rapide. Mieux vaut les reconnaître avant d’en chercher un.'],
    cards: ['theoretical-cs:alphabets-languages', 'theoretical-cs:dfa', 'theoretical-cs:nfa-subset', 'theoretical-cs:grammars-chomsky', 'theoretical-cs:context-free-grammars', 'theoretical-cs:pushdown-automata', 'theoretical-cs:turing-machines', 'theoretical-cs:lambda-calculus', 'theoretical-cs:church-turing', 'theoretical-cs:decidable-recognizable', 'theoretical-cs:halting-problem', 'theoretical-cs:reductions', 'theoretical-cs:time-space', 'theoretical-cs:p-np', 'theoretical-cs:np-completeness'],
    done: ['You can explain to someone why no program can say, for every program, whether it stops.', 'On sait expliquer à quelqu’un pourquoi aucun programme ne peut dire, pour tout programme, s’il s’arrête.'],
  },
  {
    id: 'check', page: 'formal-methods', after: ['words', 'first-algorithms', 'computable'],
    name: ['Checking a system', 'Vérifier un système'],
    why: ['Writing exactly what a system must do, then letting a program look for the case that breaks it.', 'Écrire exactement ce qu’un système doit faire, puis laisser un programme chercher le cas qui le met en défaut.'],
    cards: ['formal-methods:models-satisfaction', 'formal-methods:contracts', 'formal-methods:deduction', 'formal-methods:hoare-logic', 'formal-methods:loop-invariants', 'formal-methods:transition-systems', 'formal-methods:safety-liveness', 'formal-methods:model-checking', 'formal-methods:tla-plus'],
    done: ['You can write the rule a queue must never break, and have a model checker look for a way to break it.', 'On sait écrire la règle qu’une file ne doit jamais enfreindre, et faire chercher par un model checker un moyen de l’enfreindre.'],
  },
]

export interface Way { name: T; why: T; cards: string[] }

// once the trunk is done; each is read in its own order, none needs another
export const WAYS: Way[] = [
  { name: ['Languages and compilers', 'Langages et compilateurs'], why: ['How a program is read, and what its types promise.', 'Comment un programme est lu, et ce que ses types promettent.'],
    cards: ['theoretical-cs:regular-expressions', 'theoretical-cs:parsing', 'theoretical-cs:propositional-logic', 'theoretical-cs:proof-systems', 'theoretical-cs:simple-types', 'theoretical-cs:operational-semantics', 'theoretical-cs:type-soundness', 'formal-methods:dataflow'] },
  { name: ['Systems', 'Systèmes'], why: ['Several threads, one memory, and requests that wait.', 'Plusieurs threads, une mémoire, et des requêtes qui attendent.'],
    cards: ['algorithms:cache-locality', 'mathematics:dags', 'theoretical-cs:partial-order-time', 'algorithms:atomics-memory-models', 'algorithms:locks-contention', 'algorithms:ring-buffer', 'algorithms:lock-free-queues', 'formal-methods:deadlock-starvation', 'algorithms:basic-policies', 'mathematics:littles-law', 'mathematics:poisson-process', 'mathematics:mm1-saturation'] },
  { name: ['Research', 'Recherche'], why: ['Reading papers, then writing one that others can redo.', 'Lire des articles, puis en écrire un que d’autres peuvent refaire.'],
    cards: ['research-methodology:reading-papers', 'research-methodology:checking-claims', 'research-methodology:validity-bias', 'research-methodology:fair-comparison', 'mathematics:hypothesis-tests', 'research-methodology:multiple-tests', 'research-methodology:provenance', 'research-methodology:repeat-reproduce-replicate', 'research-methodology:science-engineering', 'research-methodology:writing-paper'] },
  { name: ['Hardware', 'Matériel'], why: ['From true and false to a circuit that has been checked.', 'Du vrai et du faux jusqu’à un circuit vérifié.'],
    cards: ['mathematics:boolean-algebra', 'mathematics:normal-forms-sat', 'algorithms:bitset', 'formal-methods:sat-solving', 'formal-methods:rtl-verification'] },
  { name: ['AI', 'IA'], why: ['What a model computes, how it learns, and the chip that runs it.', 'Ce que calcule un modèle, comment il apprend, et la puce qui le fait tourner.'],
    cards: ['mathematics:vectors-matrices', 'mathematics:linear-maps', 'mathematics:derivatives-gradient', 'mathematics:objective-constraints', 'mathematics:convexity-descent', 'mathematics:floating-point', 'mathematics:numerical-stability', 'mathematics:entropy', 'hardware/npu:systolic-array'] },
]
// the address of a way, from the page the reader comes from
export const wayId = (i: number) => `way-${['languages', 'systems', 'research', 'hardware', 'ai'][i]}`
