// The GPU anatomy page's words: titles, families, the map from the card to the transistor,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'card', color: '#f2c46d', name: ['The card', 'La carte'], line: ['What feeds the chip, cools it and links it to the PC.', 'Ce qui alimente la puce, la refroidit et la relie au PC.'] },
  { id: 'memory', color: '#d0a8ff', name: ['The memory', 'La mémoire'], line: ['Where textures and the image live, and the way they travel.', 'Où vivent les textures et l’image, et par où elles passent.'] },
  { id: 'chip', color: '#a9abff', name: ['The chip', 'La puce'], line: ['The large blocks of the GPU, and what hands out the work.', 'Les grands blocs du GPU, et ce qui distribue le travail.'] },
  { id: 'pipeline', color: '#82e9ff', name: ['The graphics pipeline', 'Le pipeline graphique'], line: ['Triangles on one side, pixels on the other.', 'Des triangles d’un côté, des pixels de l’autre.'] },
  { id: 'sm', color: '#5fe0b5', name: ['One compute block (SM)', 'Un bloc de calcul (SM)'], line: ['Where programs run, 32 threads at a time.', 'Là où tournent les programmes, 32 fils à la fois.'] },
  { id: 'ideas', color: '#ff8fab', name: ['The ideas behind a GPU', 'Les idées du GPU'], line: ['What makes it so different from a processor.', 'Ce qui le rend si différent d’un processeur.'] },
  { id: 'silicon', color: '#c9d1e8', name: ['Down to the transistor', 'Jusqu’au transistor'], line: ['A multiplication, then adders, then switches.', 'Une multiplication, puis des additionneurs, puis des interrupteurs.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'pcie-link': '×16', 'power-connector': '12V-2×6', vrm: 'VRM', 'display-outputs': 'DisplayPort · HDMI', 'memory-controller': '256 bits', crossbar: 'crossbar',
  'draw-call': 'Vulkan · D3D12', 'depth-test': 'Z-buffer', sm: 'SM · CU', warp: '×32', 'simt-lane': 'CUDA', 'texture-unit': 'TMU',
  'ray-core': 'RT', 'tensor-core': 'Tensor', simt: 'SIMT', 'shader-compiler': 'SPIR-V', 'floating-point': 'FP32', fma: 'a × b + c',
  multiplier: '24 × 24 bits', 'compressor-tree': 'Wallace', 'full-adder': '3 → 2', transistor: 'FinFET',
}

export const gpuConfig: DocConfig = { page: 'hardware/gpu', prefix: 'gpu', families: FAMILIES, labels: LABELS, words: (lang) => gpuWords(lang) }

export function gpuWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a GPU, from the card to the transistor.', 'Anatomie d’un GPU, de la carte au transistor.'),
    lede: t('What is inside a graphics card, level by level: the card, the chip, the path from triangles to pixels, one compute block, and a single lane down to its transistors. Followed through one draw call, with a drawing at each level.', 'Ce qu’il y a dans une carte graphique, niveau par niveau : la carte, la puce, le chemin des triangles aux pixels, un bloc de calcul, et une seule voie jusqu’à ses transistors. Suivi à travers un appel de dessin, avec un dessin à chaque niveau.'),
    journeyTitle: t('One draw call, from the card to the transistor', 'Un appel de dessin, de la carte au transistor'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in a draw call, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans un appel de dessin, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For one draw call', 'Pour un appel de dessin'),
    inside: t('Inside', 'Dedans'),
    numbers: t('Orders of magnitude', 'Ordres de grandeur'),
    links: t('Linked to', 'Relié à'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Parts at work', 'Pièces en jeu'),
    avoid: t('Limits', 'Limites'),
    code: '',
    xref: t('On other pages', 'Sur d’autres pages'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}
