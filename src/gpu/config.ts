// The GPU anatomy page's words: titles, families, the map from the card to the transistor,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'card', color: '#f2c46d', name: ['The card', 'La carte'], line: ['What feeds the chip, cools it and links it to the PC.', 'Ce qui alimente la puce, la refroidit et la relie au PC.'] },
  { id: 'memory', color: '#d0a8ff', name: ['The memory', 'La mémoire'], line: ['Where textures and the image live, and the way they travel.', 'Où vivent les textures et l’image, et par où elles passent.'] },
  { id: 'chip', color: '#a9abff', name: ['The chip', 'La puce'], line: ['The large blocks of the GPU, and what hands out the work.', 'Les grands blocs du GPU, et ce qui distribue le travail.'] },
  { id: 'pipeline', color: '#82e9ff', name: ['The graphics pipeline', 'Le pipeline graphique'], line: ['Triangles on one side, pixels on the other.', 'Des triangles d’un côté, des pixels de l’autre.'] },
  { id: 'sm', color: '#5fe0b5', name: ['One compute block (SM)', 'Un bloc de calcul (SM)'], line: ['Where programs run, 32 threads at a time.', 'Là où tournent les programmes, 32 fils à la fois.'] },
  { id: 'ideas', color: '#ff8fab', name: ['The ideas behind a GPU', 'Les idées du GPU'], line: ['What makes it so different from a processor.', 'Ce qui le rend si différent d’un processeur.'] },
  { id: 'silicon', color: '#c9d1e8', name: ['Down to the transistor', 'Jusqu’au transistor'], line: ['A multiplication, then adders, then switches.', 'Une multiplication, puis des additionneurs, puis des interrupteurs.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['On the card', 'Sur la carte'], note: ['The GPU is only one of the chips on the board.', 'Le GPU n’est qu’une des puces du circuit.'], parts: [['graphics-card', ''], ['pcie-link', '×16'], ['power-connector', '12V-2×6'], ['vrm', 'VRM'], ['cooler', ''], ['display-outputs', 'DisplayPort · HDMI']] },
  { zone: ['Around memory', 'Autour de la mémoire'], note: ['The path of the data, from the GDDR7 chip to the cache.', 'Le trajet des données, de la puce de GDDR7 au cache.'], parts: [['gddr7', ''], ['memory-controller', '256 bits'], ['l2-cache', ''], ['framebuffer', '']] },
  { zone: ['On the chip', 'Sur la puce'], note: ['What it takes to hand out work to thousands of lanes.', 'De quoi distribuer le travail à des milliers de voies.'], parts: [['gpu-die', ''], ['command-processor', ''], ['gpc', ''], ['crossbar', 'crossbar'], ['display-engine', '']] },
  { zone: ['The graphics pipeline', 'Le pipeline graphique'], note: ['The stages of a drawing, in order.', 'Les étapes d’un dessin, dans l’ordre.'], parts: [['draw-call', 'Vulkan · D3D12'], ['vertex-shader', ''], ['rasterizer', ''], ['depth-test', 'Z-buffer'], ['pixel-shader', ''], ['rop', '']] },
  { zone: ['In one SM', 'Dans un SM'], note: ['The block that is repeated dozens of times.', 'Le bloc qui se répète des dizaines de fois.'], parts: [['sm', 'SM · CU'], ['warp', '×32'], ['warp-scheduler', ''], ['register-file', ''], ['simt-lane', 'CUDA'], ['texture-unit', 'TMU'], ['l1-cache', ''], ['ray-core', 'RT'], ['tensor-core', 'Tensor']], wide: true },
  { zone: ['The ideas', 'Les idées'], note: ['Why it is fast, and when it stops being fast.', 'Pourquoi c’est rapide, et quand ça ne l’est plus.'], parts: [['simt', 'SIMT'], ['divergence', ''], ['latency-hiding', ''], ['shader-compiler', 'SPIR-V']] },
  { zone: ['In one compute lane', 'Dans une voie de calcul'], note: ['How a multiplication becomes silicon.', 'Comment une multiplication devient du silicium.'], parts: [['floating-point', 'FP32'], ['fma', 'a × b + c'], ['multiplier', '24 × 24 bits'], ['compressor-tree', 'Wallace'], ['full-adder', '3 → 2'], ['pipeline-register', ''], ['transistor', 'FinFET']], wide: true },
]

export const gpuConfig: DocConfig = { page: 'hardware/gpu', prefix: 'gpu', families: FAMILIES, zones: ZONES, words: (lang) => gpuWords(lang) }

export function gpuWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a GPU, from the card to the transistor.', 'Anatomie d’un GPU, de la carte au transistor.'),
    lede: t('What is inside a graphics card, level by level: the card, the chip, the path from triangles to pixels, one compute block, and a single lane down to its transistors. Followed through one draw call, with a drawing at each level.', 'Ce qu’il y a dans une carte graphique, niveau par niveau : la carte, la puce, le chemin des triangles aux pixels, un bloc de calcul, et une seule voie jusqu’à ses transistors. Suivi à travers un appel de dessin, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a GPU really works inside.', 'Écrit par Claude pour voir comment un GPU fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one draw call', 'étapes d’un appel de dessin') },
    journeyTitle: t('One draw call, from the card to the transistor', 'Un appel de dessin, de la carte au transistor'),
    mapTitle: t('Map of a GPU', 'Carte d’un GPU'),
    mapIntro: t('The GPU at each zoom level. Each name leads to its card; the small label is a common name, a size or a standard.', 'Le GPU à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une norme.'),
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
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a GPU designer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between NVIDIA, AMD, Intel and Apple, and from one generation to the next.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de GPU. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient entre NVIDIA, AMD, Intel et Apple, et d’une génération à l’autre.'),
    why: t('A GPU is often summed up as thousands of cores. The maker of this site wanted to see what those cores really are, and how a triangle becomes a colour.', 'On résume souvent un GPU à « des milliers de cœurs ». L’auteur de ce site voulait voir ce que sont vraiment ces cœurs, et comment un triangle devient une couleur.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one draw call, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’un appel de dessin, pour que fiches, étapes et dessins se répondent.'),
      t('Agents wrote the cards in parallel, by family, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Des agents ont écrit les fiches en parallèle, par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the architecture white paper or a measured source before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans le livre blanc de l’architecture ou une source mesurée avant de t’y fier.'),
  }
}
