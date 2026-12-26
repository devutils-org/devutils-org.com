// The five scientific foundations pages: what each one is about, what each takes from
// the others, and four orders in which to read them. A card is named "page:id".

import type { T } from '../doc/types.ts'

export type FoundationPage = 'mathematics' | 'theoretical-cs' | 'algorithms' | 'research-methodology' | 'formal-methods'

export const FOUNDATIONS: { page: FoundationPage; name: T; line: T }[] = [
  { page: 'mathematics', name: ['Mathematics for computer science', 'Mathématiques pour l’informatique'], line: ['The language every other page is written in: proofs, structures, chance.', 'La langue dans laquelle les autres pages sont écrites : preuves, structures, hasard.'] },
  { page: 'theoretical-cs', name: ['Theoretical computer science', 'Informatique théorique'], line: ['What can be computed at all, and at what price.', 'Ce qui se calcule, ce qui ne se calcule pas, et à quel prix.'] },
  { page: 'algorithms', name: ['Algorithms and data structures', 'Algorithmes et structures de données'], line: ['Choosing a method, proving it right, and making it fast on a real machine.', 'Choisir une méthode, la prouver correcte, la rendre rapide sur une vraie machine.'] },
  { page: 'research-methodology', name: ['Scientific research and methodology', 'Recherche scientifique et méthodologie'], line: ['Turning a measurement into something others can check.', 'Transformer une mesure en un résultat que d’autres peuvent vérifier.'] },
  { page: 'formal-methods', name: ['Formal methods', 'Méthodes formelles'], line: ['Saying exactly what a system must do, then checking that it does.', 'Dire exactement ce qu’un système doit faire, puis vérifier qu’il le fait.'] },
]

export const BRIDGES: { from: string; to: string; why: T }[] = [
  { from: 'mathematics:quantifiers', to: 'formal-methods:models-satisfaction', why: ['A property has to be stated before it can be established.', 'Une propriété doit être énoncée avant d’être établie.'] },
  { from: 'mathematics:induction', to: 'formal-methods:loop-invariants', why: ['An invariant is a proof by induction on the number of turns.', 'Un invariant est une preuve par récurrence sur le nombre de tours.'] },
  { from: 'mathematics:recurrences', to: 'algorithms:recurrences-master', why: ['A recursive program’s cost is a recurrence.', 'Le coût d’un programme récursif est une suite récurrente.'] },
  { from: 'mathematics:dags', to: 'algorithms:topological-sort', why: ['Dependencies without a cycle can be put in order.', 'Des dépendances sans cycle peuvent se mettre en ordre.'] },
  { from: 'mathematics:quantiles-tails', to: 'research-methodology:tail-uncertainty', why: ['How far a p99.9 can be trusted.', 'Jusqu’où se fier à un p99.9.'] },
  { from: 'mathematics:confidence-intervals', to: 'research-methodology:effect-size-intervals', why: ['An effect comes with its uncertainty.', 'Un effet se donne avec son incertitude.'] },
  { from: 'mathematics:mm1-saturation', to: 'performance:queueing', why: ['The model behind the bend of a latency curve.', 'Le modèle derrière le coude d’une courbe de latence.'] },
  { from: 'mathematics:vectors-matrices', to: 'hardware/npu:systolic-array', why: ['A matrix product laid out in silicon.', 'Un produit de matrices disposé dans le silicium.'] },
  { from: 'mathematics:boolean-algebra', to: 'formal-methods:sat-solving', why: ['A circuit or a rule becomes a formula to satisfy.', 'Un circuit ou une règle devient une formule à satisfaire.'] },
  { from: 'theoretical-cs:dfa', to: 'formal-methods:transition-systems', why: ['A system is an automaton that never has to stop.', 'Un système est un automate qui n’a pas à s’arrêter.'] },
  { from: 'theoretical-cs:halting-problem', to: 'formal-methods:what-each-guarantees', why: ['Why no tool decides everything about every program.', 'Pourquoi aucun outil ne décide de tout sur tous les programmes.'] },
  { from: 'theoretical-cs:np-completeness', to: 'algorithms:approximation', why: ['What to do when no fast exact method is known.', 'Que faire quand aucune méthode exacte rapide n’est connue.'] },
  { from: 'theoretical-cs:partial-order-time', to: 'algorithms:atomics-memory-models', why: ['Two events may have no order at all.', 'Deux événements peuvent n’avoir aucun ordre.'] },
  { from: 'algorithms:ring-buffer', to: 'formal-methods:tla-plus', why: ['The same bounded queue, programmed then specified.', 'La même file bornée, programmée puis spécifiée.'] },
  { from: 'algorithms:asymptotic', to: 'performance:complexity', why: ['A growth rate is a model; a duration is measured.', 'Une croissance est un modèle ; une durée se mesure.'] },
  { from: 'algorithms:measuring', to: 'research-methodology:variables-baseline', why: ['Comparing two versions is an experiment.', 'Comparer deux versions est une expérience.'] },
]

export const PATHS: { name: T; steps: string[] }[] = [
  { name: ['What can be computed', 'Ce qui se calcule'], steps: ['mathematics:propositions', 'mathematics:sets', 'mathematics:induction', 'theoretical-cs:dfa', 'theoretical-cs:halting-problem', 'theoretical-cs:p-np'] },
  { name: ['Systems', 'Systèmes'], steps: ['mathematics:graphs', 'algorithms:graph-traversal', 'algorithms:atomics-memory-models', 'formal-methods:loop-invariants', 'formal-methods:model-checking'] },
  { name: ['Research', 'Recherche'], steps: ['mathematics:random-variables', 'mathematics:confidence-intervals', 'mathematics:mm1-saturation', 'research-methodology:variables-baseline', 'research-methodology:effect-size-intervals', 'research-methodology:writing-paper'] },
  { name: ['Hardware', 'Matériel'], steps: ['mathematics:boolean-algebra', 'formal-methods:models-satisfaction', 'formal-methods:sat-solving', 'formal-methods:rtl-verification'] },
  { name: ['AI', 'IA'], steps: ['mathematics:vectors-matrices', 'mathematics:derivatives-gradient', 'mathematics:convexity-descent', 'hardware/npu:systolic-array'] },
]
