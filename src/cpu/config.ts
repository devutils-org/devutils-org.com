// The CPU anatomy page's words: titles, families, the map of the processor
// from its package to the transistor, and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'package', color: '#f2c46d', name: ['Package, power and clock', 'Boîtier, énergie et horloge'], line: ['What holds the chip, feeds it and cools it.', 'Ce qui tient la puce, l’alimente et la refroidit.'] },
  { id: 'die', color: '#a9abff', name: ['The chip', 'La puce'], line: ['The blocks laid out on the silicon, and how they talk.', 'Les blocs posés sur le silicium, et comment ils se parlent.'] },
  { id: 'frontend', color: '#82e9ff', name: ['Front-end of a core', 'Front-end d’un cœur'], line: ['Guessing, fetching and decoding the next instructions.', 'Deviner, lire et décoder les prochaines instructions.'] },
  { id: 'backend', color: '#5fe0b5', name: ['Execution engine', 'Moteur d’exécution'], line: ['Renaming, waiting, computing and retiring.', 'Renommer, attendre, calculer et retirer.'] },
  { id: 'memory', color: '#d0a8ff', name: ['Caches and memory of a core', 'Caches et mémoire d’un cœur'], line: ['Keeping the data close, and the copies coherent.', 'Garder les données près, et les copies cohérentes.'] },
  { id: 'execution', color: '#ff8fab', name: ['How a core goes fast', 'Comment un cœur va vite'], line: ['The ideas behind every modern core.', 'Les idées derrière tous les cœurs modernes.'] },
  { id: 'silicon', color: '#c9d1e8', name: ['Down to the transistor', 'Jusqu’au transistor'], line: ['Gates, bits and switches a few nanometres wide.', 'Des portes, des bits et des interrupteurs de quelques nanomètres.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  socket: 'LGA / BGA', 'power-delivery': 'VRM', clock: 'PLL', imc: 'DDR', io: 'PCIe', 'power-management': 'DVFS',
  isa: 'x86-64 · ARM64', 'vector-unit': 'SIMD', coherence: 'MESI', 'logic-gate': 'CMOS', 'sram-cell': '6T', transistor: 'FinFET / GAA',
  'process-node': 'nm',
}

export const cpuConfig: DocConfig = { page: 'hardware/cpu', prefix: 'cpu', families: FAMILIES, labels: LABELS, words: (lang) => cpuWords(lang) }

export function cpuWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a CPU, from the socket to the transistor.', 'Anatomie d’un CPU, du socket au transistor.'),
    lede: t('What is inside a processor, level by level: the package on the motherboard, the blocks on the chip, the parts of one core, the pipeline, and the gates and transistors everything is made of. Followed through one instruction, with a drawing at each level.', 'Ce qu’il y a dans un processeur, niveau par niveau : le boîtier sur la carte mère, les blocs sur la puce, les pièces d’un cœur, le pipeline, et les portes et transistors dont tout est fait. Suivi à travers une seule instruction, avec un dessin à chaque niveau.'),
    journeyTitle: t('One instruction, from the socket to the transistor', 'Une instruction, du socket au transistor'),
    focus: t('For one instruction', 'Pour une instruction'),
  }
}
