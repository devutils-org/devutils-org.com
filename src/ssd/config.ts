// The SSD anatomy page's words: titles, families, the map from the connector to the cell,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'module', color: '#f2c46d', name: ['The M.2 card', 'La carte M.2'], line: ['What carries the chips, feeds them and cools them.', 'Ce qui porte les puces, les alimente et les refroidit.'] },
  { id: 'protocol', color: '#82e9ff', name: ['Talking to the PC', 'Le dialogue avec le PC'], line: ['How a command arrives and how the data crosses over.', 'Comment une commande arrive et comment les données traversent.'] },
  { id: 'controller', color: '#a9abff', name: ['The controller', 'Le contrôleur'], line: ['A whole small computer, dedicated to the flash.', 'Un petit ordinateur entier, dédié à la flash.'] },
  { id: 'ftl', color: '#ff8fab', name: ['The translation layer', 'La couche de traduction'], line: ['The software that makes flash look like a disk.', 'Le logiciel qui fait passer de la flash pour un disque.'] },
  { id: 'package', color: '#5fe0b5', name: ['The flash chips', 'Les puces de flash'], line: ['Stacked dies, divided into planes.', 'Des puces empilées, découpées en plans.'] },
  { id: 'array', color: '#d0a8ff', name: ['The 3D array', 'La matrice en 3D'], line: ['Hundreds of layers pierced by vertical holes.', 'Des centaines de couches percées de trous verticaux.'] },
  { id: 'cell', color: '#c9d1e8', name: ['The cell', 'La cellule'], line: ['A few trapped electrons, and what becomes of them.', 'Quelques électrons piégés, et ce qu’ils deviennent.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['On the M.2 card', 'Sur la carte M.2'], note: ['A few chips, a connector, and what feeds them.', 'Quelques puces, un connecteur, et de quoi les nourrir.'], parts: [['m2-module', '22 × 80 mm'], ['edge-connector', 'M key'], ['power-supply', ''], ['power-loss-protection', 'PLP'], ['thermal', ''], ['dram-cache', 'LPDDR4']] },
  { zone: ['Between the PC and the SSD', 'Entre le PC et le SSD'], note: ['Queues in memory and a PCI Express link.', 'Des files en mémoire et un lien PCI Express.'], parts: [['nvme', ''], ['queues', 'SQ · CQ'], ['doorbell', ''], ['pcie-link', '×4'], ['dma', ''], ['host-memory-buffer', 'HMB'], ['trim', 'Deallocate']] },
  { zone: ['In the controller', 'Dans le contrôleur'], note: ['The blocks the data goes through.', 'Les blocs que traversent les données.'], parts: [['controller', ''], ['firmware', ''], ['write-buffer', 'SRAM'], ['encryption', 'AES'], ['ecc-engine', 'LDPC'], ['flash-interface', 'ONFI · Toggle']] },
  { zone: ['In its firmware', 'Dans son firmware'], note: ['What the SSD does without ever telling the system.', 'Ce que le SSD fait sans jamais le dire au système.'], parts: [['ftl', ''], ['mapping-table', 'L2P'], ['garbage-collection', 'GC'], ['wear-leveling', ''], ['over-provisioning', 'OP'], ['write-amplification', 'WAF']] },
  { zone: ['In a flash package', 'Dans un boîtier de flash'], note: ['Stacked dies and their circuits.', 'Des puces empilées et leurs circuits.'], parts: [['nand-package', 'BGA'], ['nand-die', '1 Tbit'], ['plane', ''], ['page-register', ''], ['charge-pump', '≈ 20 V'], ['peripheral-circuits', 'CMOS']] },
  { zone: ['In a block', 'Dans un bloc'], note: ['The smallest thing that can be erased.', 'La plus petite chose qu’on efface.'], parts: [['block', ''], ['page', ''], ['string', ''], ['wordline', 'WL'], ['staircase', ''], ['slc-cache', 'pSLC']] },
  { zone: ['In a cell', 'Dans une cellule'], note: ['Where bits are kept without power.', 'Où les bits sont gardés sans courant.'], parts: [['charge-trap-cell', ''], ['tunnel-oxide', 'SiO₂'], ['programming', 'ISPP'], ['threshold-voltage', 'Vt'], ['bits-per-cell', 'SLC · TLC · QLC'], ['erase', ''], ['endurance', 'TBW'], ['retention', '']], wide: true },
]

export const ssdConfig: DocConfig = { page: 'hardware/ssd', prefix: 'ssd', families: FAMILIES, zones: ZONES, words: (lang) => ssdWords(lang) }

export function ssdWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of an SSD, from the connector to the cell.', 'Anatomie d’un SSD, du connecteur à la cellule.'),
    lede: t('What is inside an NVMe SSD, level by level: the M.2 card, the controller, the stacked flash dies, the layers of a block, and the cell that traps a few electrons. Followed through one write, with a drawing at each level.', 'Ce qu’il y a dans un SSD NVMe, niveau par niveau : la carte M.2, le contrôleur, les puces de flash empilées, les couches d’un bloc, et la cellule qui piège quelques électrons. Suivi à travers une seule écriture, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how an SSD really works inside.', 'Écrit par Claude pour voir comment un SSD fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one write', 'étapes d’une écriture') },
    journeyTitle: t('One write, from the connector to the cell', 'Une écriture, du connecteur à la cellule'),
    mapTitle: t('Map of an SSD', 'Carte d’un SSD'),
    mapIntro: t('The SSD at each zoom level. Each name leads to its card; the small label is a common name, a size or a standard.', 'Le SSD à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une norme.'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in writing 4 KiB, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans l’écriture de 4 Kio, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For one write', 'Pour une écriture'),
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
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by an SSD designer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between makers, controllers and flash generations.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de SSD. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient entre fabricants, contrôleurs et générations de flash.'),
    why: t('An SSD looks simple: you write, you read back. The maker of this site wanted to see everything its controller quietly does to keep that true.', 'Un SSD paraît simple : on écrit, on relit. L’auteur de ce site voulait voir tout ce que son contrôleur fait en silence pour que cela reste vrai.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one write, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’une écriture, pour que fiches, étapes et dessins se répondent.'),
      t('Agents wrote the cards in parallel, by family, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Des agents ont écrit les fiches en parallèle, par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the datasheet of the SSD or the flash before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans la fiche technique du SSD ou de la flash avant de t’y fier.'),
  }
}
