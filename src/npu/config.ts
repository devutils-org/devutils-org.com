// The AI accelerator anatomy page's words: titles, families, the map from the board to a single multiplier,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'board', color: '#f2c46d', name: ['The board and the cluster', 'La carte et la grappe'], line: ['Four chips, water, power and links.', 'Quatre puces, de l’eau, du courant et des liens.'] },
  { id: 'package', color: '#ff8fab', name: ['The package', 'Le boîtier'], line: ['One compute chip and its memory, side by side.', 'Une puce de calcul et sa mémoire, côte à côte.'] },
  { id: 'chip', color: '#a9abff', name: ['The blocks of the chip', 'Les blocs de la puce'], line: ['Memories, wires, cores and the great grids.', 'Des mémoires, des fils, des cœurs et de grandes grilles.'] },
  { id: 'array', color: '#82e9ff', name: ['The systolic array', 'Le réseau systolique'], line: ['How numbers cross the grid, beat by beat.', 'Comment les nombres traversent la grille, battement par battement.'] },
  { id: 'cell', color: '#5fe0b5', name: ['The compute cell', 'La case de calcul'], line: ['A multiplier, an adder and a few registers.', 'Un multiplieur, un additionneur et quelques registres.'] },
  { id: 'numbers', color: '#d0a8ff', name: ['Numbers and their price', 'Les nombres et leur prix'], line: ['Short formats, energy, advertised rates.', 'Formats courts, énergie, débits annoncés.'] },
  { id: 'family', color: '#c9d1e8', name: ['Around the accelerator', 'Autour de l’accélérateur'], line: ['The operation, the compiler and the cousins.', 'L’opération, le compilateur et les cousins.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['On the board', 'Sur la carte'], note: ['Four packages, and what feeds and links them.', 'Quatre boîtiers, et ce qui les alimente et les relie.'], parts: [['accelerator-board', 'TPU v4'], ['host-link', 'PCIe ×16'], ['power-stages', 'VRM'], ['cold-plate', ''], ['ici-link', 'ICI'], ['pod', '4 096']], wide: true },
  { zone: ['Inside the package', 'Dans le boîtier'], note: ['Silicon laid on silicon.', 'Du silicium posé sur du silicium.'], parts: [['tpu-package', ''], ['compute-die', '7 nm'], ['hbm-stack', 'HBM'], ['interposer', ''], ['micro-bump', '55 µm'], ['package-substrate', '']] },
  { zone: ['On the chip', 'Sur la puce'], note: ['Mostly memory and wires, around two cores.', 'Surtout de la mémoire et des fils, autour de deux cœurs.'], parts: [['hbm-controller', ''], ['on-chip-network', ''], ['common-memory', 'CMEM'], ['tensor-dma', 'DMA'], ['tensorcore', '×2'], ['vector-memory', 'VMEM'], ['sequencer', 'VLIW'], ['matrix-unit', 'MXU'], ['vector-unit', '128'], ['sparse-core', '']], wide: true },
  { zone: ['In the grid', 'Dans la grille'], note: ['128 rows, 128 columns, one direction for each kind of number.', '128 rangées, 128 colonnes, un sens pour chaque sorte de nombre.'], parts: [['systolic-array', '128 × 128'], ['weight-loading', 'W'], ['input-skew', 'X'], ['partial-sum', 'Σ'], ['accumulators', 'Y'], ['utilization', '%']], wide: true },
  { zone: ['In a single cell', 'Dans une seule case'], note: ['x × w + s.', 'x × w + s.'], parts: [['mac-cell', 'MAC'], ['pipeline-register', ''], ['small-multiplier', '8 × 8'], ['wide-adder', 'FP32']] },
  { zone: ['The numbers', 'Les nombres'], note: ['What they weigh and what they cost.', 'Ce qu’ils pèsent et ce qu’ils coûtent.'], parts: [['bfloat16', 'BF16'], ['int8-quantization', 'INT8'], ['energy-per-operation', 'pJ'], ['peak-throughput', 'TFLOPS']] },
  { zone: ['Before and beside', 'Avant et à côté'], note: ['What gives the chip its work, and its relatives.', 'Ce qui donne du travail à la puce, et ses parentes.'], parts: [['matrix-multiplication', 'Y = X × W'], ['xla-compiler', 'XLA'], ['gpu-comparison', 'GPU'], ['laptop-npu', 'NPU'], ['tpu-generations', 'v1 → 8']] },
]

export const npuConfig: DocConfig = { page: 'hardware/npu', prefix: 'npu', families: FAMILIES, zones: ZONES, words: (lang) => npuWords(lang) }

export function npuWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of an AI accelerator, from the board to the multiplier.', 'Anatomie d’un accélérateur IA, de la carte au multiplieur.'),
    lede: t('What an AI accelerator does, level by level: the board and its four water-cooled chips, the package and its stacks of memory, the floorplan of the chip, the grid where numbers advance in waves, and a single compute cell. Followed through one matrix multiplication in a Google TPU v4, with a drawing at each level.', 'Ce que fait un accélérateur IA, niveau par niveau : la carte et ses quatre puces refroidies par eau, le boîtier et ses piles de mémoire, le plan de la puce, la grille où les nombres avancent par vagues, et une seule case de calcul. Suivi à travers une multiplication de matrices dans un Google TPU v4, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how an AI accelerator really works inside.', 'Écrit par Claude pour voir comment un accélérateur IA fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one multiplication', 'étapes d’une multiplication') },
    journeyTitle: t('One matrix multiplication, from the board to the multiplier', 'Une multiplication de matrices, de la carte au multiplieur'),
    mapTitle: t('Map of an AI accelerator', 'Plan d’un accélérateur IA'),
    mapIntro: t('The accelerator at each zoom level. Each name leads to its card; the small label is a common name, a size or a unit.', 'L’accélérateur à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une unité.'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the multiplication, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la multiplication, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this multiplication', 'Pour cette multiplication'),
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
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a chip designer. It is a guide for finding your way, not a reference: the figures come from Google’s papers and documentation where they exist, the others are rough orders of magnitude, and they change from one generation to the next.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de puces. C’est un guide pour s’orienter, pas une référence : les chiffres viennent des articles et de la documentation de Google quand ils existent, les autres sont des ordres de grandeur, et ils changent d’une génération à l’autre.'),
    why: t('The graphics card page had shown one lane of calculation among thousands. The maker of this site wanted to see what a chip looks like when it is built around a single operation, and why moving a number costs more than multiplying it.', 'La page sur la carte graphique montrait une voie de calcul parmi des milliers. L’auteur de ce site voulait voir à quoi ressemble une puce bâtie autour d’une seule opération, et pourquoi déplacer un nombre coûte plus cher que le multiplier.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, read Google’s papers on the TPU, then fixed the list of parts, their ids and the journey of one multiplication, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a lu les articles de Google sur le TPU, puis fixé la liste des pièces, leurs identifiants et le trajet d’une multiplication, pour que fiches, étapes et dessins se répondent.'),
      t('The same agent wrote the cards in both languages and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Le même agent a écrit les fiches dans les deux langues et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. The main figures were compared with Google’s papers, but no person reviewed them line by line. The exact floorplan of TPU v4 and the inside of its cells are not public: the drawings follow the published plan of a sister chip, TPU v4i, and the textbook scheme. Check a figure in the papers cited before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les principaux chiffres ont été comparés aux articles de Google, mais aucune personne ne les a relus ligne à ligne. Le plan exact du TPU v4 et l’intérieur de ses cases ne sont pas publics : les dessins suivent le plan publié d’une puce sœur, le TPU v4i, et le schéma des manuels. Vérifie un chiffre dans les articles cités avant de t’y fier.'),
  }
}
