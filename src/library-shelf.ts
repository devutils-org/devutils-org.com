// The pages of the Library, once: their groups, their short names and what each
// one is about. The menu, the trail, the index on the Library's first page and
// the way from one page to the next all read this list.

import type { Lang } from './i18n.ts'
import { COMPONENTS } from './components/list.ts'
import { FOUNDATIONS } from './foundations/list.ts'
import { pageOf, route } from './pages.ts'

type T = readonly [en: string, fr: string]
export interface ShelfPage { key: string; name: T; line: T }
export interface Shelf { id: string; name: T; pages: ShelfPage[] }

const foundation = (page: string, name: T): ShelfPage => ({ key: `library-${page}`, name, line: FOUNDATIONS.find((f) => f.page === page)!.line })

export const SHELVES: Shelf[] = [
  {
    id: 'overview', name: ['Overview', 'Vue d’ensemble'], pages: [
      { key: 'library', name: ['Computing stack', 'Pile informatique'], line: ['Seventeen layers from physics to AI, on one map.', 'Dix-sept couches de la physique à l’IA, sur une seule carte.'] },
      { key: 'library-story', name: ['The story', 'Le récit'], line: ['From Aristotle to Linus Torvalds, in one story.', 'D’Aristote à Linus Torvalds, en un seul récit.'] },
      { key: 'library-history', name: ['History', 'Histoire'], line: ['The events in order, each with its people and a source.', 'Les événements dans l’ordre, chacun avec ses personnes et une source.'] },
      { key: 'library-figures', name: ['Figures', 'Figures'], line: ['The people who shaped each layer, and what they brought.', 'Les personnes qui ont façonné chaque couche, et ce qu’elles ont apporté.'] },
      { key: 'library-making-of', name: ['How it is made', 'Comment c’est fait'], line: ['What the AI did, what was checked and what was not.', 'Ce que l’IA a fait, ce qui a été vérifié et ce qui ne l’a pas été.'] },
    ],
  },
  {
    id: 'documentation', name: ['Documentation', 'Documentation'], pages: [
      { key: 'library-hardware', name: ['Hardware', 'Matériel'], line: ['The parts of a computer, and the path of a request through them.', 'Les pièces d’un ordinateur, et le trajet d’une requête à travers elles.'] },
      { key: 'library-architecture', name: ['Code architecture', 'Architecture du code'], line: ['Shaping code inside an application so that it stays easy to change.', 'Organiser le code d’une application pour qu’il reste facile à changer.'] },
      { key: 'library-system-architecture', name: ['System architecture', 'Architecture système'], line: ['Servers, databases, caches and queues: how the pieces fit together.', 'Serveurs, bases, caches et files : comment les pièces s’assemblent.'] },
      { key: 'library-testing', name: ['Testing', 'Tests'], line: ['Every kind of test: what it catches and what it misses.', 'Chaque type de test : ce qu’il attrape et ce qu’il laisse passer.'] },
      { key: 'library-performance', name: ['Performance', 'Performance'], line: ['Finding out why it is slow, with measurements.', 'Trouver pourquoi c’est lent, mesures à l’appui.'] },
    ],
  },
  {
    id: 'boards', name: ['Boards, from zero', 'Cartes, de zéro'], pages: [
      { key: 'library-bare-metal', name: ['Bare-metal basics', 'Bases du bare-metal'], line: ['What to know before the first LED: voltage, binary, C, linker, registers, circuits.', 'Ce qu’il faut savoir avant la première LED : tension, binaire, C, linker, registres, circuits.'] },
      { key: 'library-boards-arduino-uno', name: ['Arduino Uno', 'Arduino Uno'], line: ['An 8-bit chip simple enough to be known whole, and ten steps to program it bare.', 'Une puce 8 bits assez simple pour être connue en entier, et dix étapes pour la programmer à nu.'] },
      { key: 'library-boards-nucleo-f401re', name: ['STM32 Nucleo', 'STM32 Nucleo'], line: ['A 32-bit Cortex-M4 and its probe, from the reset to interrupts.', 'Un Cortex-M4 32 bits et sa sonde, du reset aux interruptions.'] },
      { key: 'library-boards-basys-3', name: ['Basys 3 FPGA', 'FPGA Basys 3'], line: ['A chip whose circuit you draw yourself, from a wire to a serial link.', 'Une puce dont on dessine soi-même le circuit, du simple fil à la liaison série.'] },
    ],
  },
  {
    id: 'foundations', name: ['Scientific foundations', 'Fondements scientifiques'], pages: [
      { key: 'library-roadmap', name: ['Where to start', 'Par où commencer'], line: ['The five pages below in six stages: what to read, and in what order.', 'Les cinq pages ci-dessous en six étapes : quoi lire, et dans quel ordre.'] },
      foundation('mathematics', ['Mathematics', 'Mathématiques']),
      foundation('theoretical-cs', ['Theoretical CS', 'Informatique théorique']),
      foundation('algorithms', ['Algorithms', 'Algorithmes']),
      foundation('research-methodology', ['Research method', 'Méthode de recherche']),
      foundation('formal-methods', ['Formal methods', 'Méthodes formelles']),
    ],
  },
  {
    id: 'trades', name: ['Trades', 'Métiers'], pages: [
      { key: 'library-security', name: ['Security', 'Sécurité'], line: ['Attacks, flaws and defences on each layer.', 'Attaques, failles et défenses sur chaque couche.'] },
      { key: 'library-embedded', name: ['Embedded', 'Embarqué'], line: ['Firmware, real time, FPGAs and chips: the work closest to the hardware.', 'Firmware, temps réel, FPGA et puces : le travail au plus près du matériel.'] },
      { key: 'library-systems', name: ['Systems engineering', 'Ingénierie système'], line: ['What to build, measure and repair, from the kernel to the cluster.', 'Ce qu’on construit, mesure et répare, du noyau au cluster.'] },
      { key: 'library-infra', name: ['Infra & DevOps', 'Infra & DevOps'], line: ['Keeping software running, from git push to production.', 'Faire tourner le logiciel, du git push à la production.'] },
      { key: 'library-system-design', name: ['System design', 'System design'], line: ['Building blocks, databases and patterns for a system that grows.', 'Briques, bases de données et patterns pour un système qui grandit.'] },
      { key: 'library-ux', name: ['UX & design', 'UX & design'], line: ['Understanding people, then designing what they use.', 'Comprendre les gens, puis concevoir ce qu’ils utilisent.'] },
      { key: 'library-product-owner', name: ['Product Owner', 'Product Owner'], line: ['The Product Owner’s job, seen from development.', 'Le métier de Product Owner, vu depuis le développement.'] },
      { key: 'library-ai', name: ['AI', 'IA'], line: ['Models, their problems and what solves them, down to the hardware.', 'Les modèles, leurs problèmes et ce qui les résout, jusqu’au matériel.'] },
    ],
  },
]

const parts: ShelfPage[] = COMPONENTS.map((c) => ({ key: c.key, name: [c.name.en, c.name.fr], line: [c.line.en, c.line.fr] }))

// every page in the order they follow one another: the components come after
// Hardware, and how it is made closes the Library
const all = SHELVES.flatMap((s) => s.pages.flatMap((p) => (p.key === 'library-hardware' ? [p, ...parts] : [p])))
export const READING: ShelfPage[] = [...all.filter((p) => p.key !== 'library-making-of'), all.find((p) => p.key === 'library-making-of')!]

export const shelfPage = (key: string) => {
  const p = READING.find((x) => x.key === key)
  if (!p) throw new Error(`src/library-shelf.ts: no page ${key}`)
  return p
}
export const shelfHref = (p: ShelfPage, lang: Lang) => route(pageOf(p.key, lang))
