// The RAM anatomy page's words: titles, families, the map from the module to the cell,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'module', color: '#f2c46d', name: ['The module', 'La barrette'], line: ['What carries the chips, feeds them and links them to the board.', 'Ce qui porte les puces, les alimente et les relie à la carte.'] },
  { id: 'controller', color: '#a9abff', name: ['The controller, in the processor', 'Le contrôleur, dans le processeur'], line: ['What turns an address into commands and puts them in the right order.', 'Ce qui traduit une adresse en commandes et les met dans le bon ordre.'] },
  { id: 'bus', color: '#82e9ff', name: ['The bus', 'Le bus'], line: ['The wires between the processor and the chips, and how to talk fast on them.', 'Les fils entre le processeur et les puces, et la façon d’y parler vite.'] },
  { id: 'chip', color: '#5fe0b5', name: ['A DRAM chip', 'Une puce de DRAM'], line: ['The banks, decoders and outputs of a single chip.', 'Les banques, les décodeurs et les sorties d’une seule puce.'] },
  { id: 'array', color: '#d0a8ff', name: ['The array', 'La matrice'], line: ['Rows, columns, and the amplifiers that read them.', 'Des lignes, des colonnes, et les amplificateurs qui les lisent.'] },
  { id: 'cell', color: '#c9d1e8', name: ['The cell', 'La cellule'], line: ['One transistor, one capacitor, and a charge that leaks away.', 'Un transistor, un condensateur, et une charge qui fuit.'] },
  { id: 'ideas', color: '#ff8fab', name: ['Speed and reliability', 'Vitesse et fiabilité'], line: ['What sets the latency, the bandwidth and the error rate.', 'Ce qui fixe la latence, le débit et le taux d’erreurs.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['On the motherboard', 'Sur la carte mère'], note: ['The module, what holds it and what feeds it.', 'La barrette, ce qui la tient et ce qui la nourrit.'], parts: [['dimm', 'UDIMM'], ['slot', ''], ['contacts', '288'], ['module-pmic', '5 V'], ['spd', 'EEPROM']] },
  { zone: ['In the processor', 'Dans le processeur'], note: ['Where an address becomes a series of commands.', 'Là où une adresse devient une suite de commandes.'], parts: [['memory-controller', 'IMC'], ['address-mapping', ''], ['command-scheduler', ''], ['memory-phy', ''], ['training', '']] },
  { zone: ['In between, the bus', 'Entre les deux, le bus'], note: ['Dozens of wires that switch billions of times per second.', 'Des dizaines de fils qui changent des milliards de fois par seconde.'], parts: [['channel', '2 × 32 bits'], ['command-bus', 'CA'], ['data-bus', 'DQ'], ['strobe', 'DQS'], ['burst', 'BL16'], ['termination', 'ODT']] },
  { zone: ['In a chip', 'Dans une puce'], note: ['Thirty-two banks, and what picks the right one.', 'Trente-deux banques, et ce qui choisit la bonne.'], parts: [['dram-chip', '×8'], ['bank-group', ''], ['bank', ''], ['row-decoder', ''], ['column-decoder', ''], ['prefetch', '16n'], ['mode-registers', 'MR'], ['io-circuits', '']], wide: true },
  { zone: ['In a bank', 'Dans une banque'], note: ['A grid of wires with one bit at each crossing.', 'Une grille de fils avec un bit à chaque croisement.'], parts: [['mat', ''], ['wordline', 'WL'], ['bitline', 'BL'], ['sense-amplifier', 'SA'], ['row-buffer', 'page'], ['precharge', 'VDD/2']] },
  { zone: ['In a cell', 'Dans une cellule'], note: ['Where a bit is really kept, and why it fades.', 'Où un bit est vraiment gardé, et pourquoi il s’efface.'], parts: [['cell', ''], ['access-transistor', ''], ['capacitor', 'fF'], ['leakage', ''], ['refresh', 'REF'], ['dram-process', '1a · 1b · 1c']] },
  { zone: ['What matters when choosing and understanding', 'Ce qui compte pour choisir et comprendre'], note: ['Properties of the whole, not parts.', 'Des propriétés de l’ensemble, pas des pièces.'], parts: [['timings', 'CL-tRCD-tRP'], ['latency-bandwidth', ''], ['memory-profiles', 'XMP · EXPO'], ['on-die-ecc', ''], ['ecc-dimm', ''], ['rowhammer', ''], ['ddr-generations', 'DDR4 · DDR5']], wide: true },
]

export const ramConfig: DocConfig = { page: 'hardware/ram', prefix: 'ram', families: FAMILIES, zones: ZONES, words: (lang) => ramWords(lang) }

export function ramWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of RAM, from the module to the cell.', 'Anatomie de la RAM, de la barrette à la cellule.'),
    lede: t('What is inside a memory module, level by level: the module on the motherboard, the bus that links it to the processor, the banks of a chip, the array, and the cell that keeps a single bit. Followed through one read, with a drawing at each level.', 'Ce qu’il y a dans une barrette de mémoire, niveau par niveau : la barrette sur la carte mère, le bus qui la relie au processeur, les banques d’une puce, la matrice, et la cellule qui garde un seul bit. Suivi à travers une seule lecture, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how memory really works inside.', 'Écrit par Claude pour voir comment la mémoire vive fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one read', 'étapes d’une lecture') },
    journeyTitle: t('One read, from the module to the cell', 'Une lecture, de la barrette à la cellule'),
    mapTitle: t('Map of a memory system', 'Carte d’une mémoire vive'),
    mapIntro: t('Memory at each zoom level. Each name leads to its card; the small label is a common name, a size or a standard.', 'La mémoire à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une norme.'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in reading a line, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la lecture d’une ligne, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For one read', 'Pour une lecture'),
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
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a memory designer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between makers, speeds and DDR generations.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de mémoires. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient entre fabricants, vitesses et générations de DDR.'),
    why: t('After the processor, the component it waits for most: the maker of this site wanted to see where the time of a memory access goes.', 'Après le processeur, le composant qui le fait le plus attendre : l’auteur de ce site voulait voir où va le temps d’un accès à la mémoire.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one read, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’une lecture, pour que fiches, étapes et dessins se répondent.'),
      t('Agents wrote the cards in parallel, by family, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Des agents ont écrit les fiches en parallèle, par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the datasheet of the chip or the module before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans la fiche technique de la puce ou de la barrette avant de t’y fier.'),
  }
}
