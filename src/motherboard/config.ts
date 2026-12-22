// The motherboard anatomy page's words: titles, families, the map from the button to the signal,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'board', color: '#f2c46d', name: ['The board and its connectors', 'La carte et ses connecteurs'], line: ['What you see when you open the case.', 'Ce qu’on voit en ouvrant le boîtier.'] },
  { id: 'power', color: '#ff8fab', name: ['Power', 'L’alimentation'], line: ['From 12 V to the single volt the processor asks for.', 'Du 12 V au volt unique que demande le processeur.'] },
  { id: 'chipset', color: '#a9abff', name: ['Chipset, clock and reset', 'Chipset, horloge et reset'], line: ['What coordinates the board and hands out the ports.', 'Ce qui coordonne la carte et distribue les ports.'] },
  { id: 'firmware', color: '#82e9ff', name: ['Start-up', 'Le démarrage'], line: ['The first code that runs, and the chip it lives in.', 'Le premier code exécuté, et la puce où il vit.'] },
  { id: 'pcb', color: '#5fe0b5', name: ['The circuit board', 'Le circuit imprimé'], line: ['Layers of copper and glass fibre.', 'Des couches de cuivre et de fibre de verre.'] },
  { id: 'pcie', color: '#d0a8ff', name: ['The PCI Express exchange', 'L’échange PCI Express'], line: ['How a question leaves and how the answer comes back.', 'Comment une question part et comment la réponse revient.'] },
  { id: 'signal', color: '#c9d1e8', name: ['The signal of a lane', 'Le signal d’une voie'], line: ['Two wires, a wave, 32 billion bits per second.', 'Deux fils, une onde, 32 milliards de bits par seconde.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['On the board', 'Sur la carte'], note: ['A large circuit board, and what plugs into it.', 'Un grand circuit, et ce qui se branche dessus.'], parts: [['atx-board', '305 × 244 mm'], ['socket', 'LGA'], ['dimm-slots', 'DDR5'], ['pcie-slot', '×16'], ['m2-slot', 'NVMe'], ['rear-io', 'USB · RJ45'], ['front-panel', '']], wide: true },
  { zone: ['Around the processor, power', 'Autour du processeur, le courant'], note: ['From the 24-pin plug to the power stages.', 'De la prise à 24 broches aux étages de puissance.'], parts: [['atx-connector', 'ATX'], ['eps-connector', 'EPS 12 V'], ['standby-power', '5VSB'], ['power-sequence', 'PS_ON# · PWR_OK'], ['vrm', 'VRM'], ['pwm-controller', 'PWM'], ['power-stage', 'MOSFET'], ['inductor', ''], ['capacitors', '']], wide: true },
  { zone: ['The chipset and its neighbours', 'Le chipset et ses voisins'], note: ['The chips that coordinate the rest.', 'Les puces qui coordonnent le reste.'], parts: [['chipset', 'PCH'], ['dmi-link', 'DMI'], ['clock-generator', '100 MHz'], ['reset-signal', 'PERST#'], ['super-io', 'Super I/O · EC']] },
  { zone: ['At start-up', 'Au démarrage'], note: ['A small chip, and the code that comes out of it.', 'Une petite puce, et le code qui en sort.'], parts: [['spi-flash', 'SPI'], ['management-engine', 'CSME · PSP'], ['reset-vector', '0xFFFFFFF0'], ['uefi', ''], ['post', 'POST'], ['memory-training', ''], ['cmos-battery', 'CR2032']] },
  { zone: ['Inside the thickness of the board', 'Dans l’épaisseur du circuit'], note: ['1.6 mm of copper and glass.', '1,6 mm de cuivre et de verre.'], parts: [['pcb-layers', 'FR-4'], ['trace', ''], ['via', ''], ['copper-plane', 'GND'], ['impedance', '85 Ω'], ['length-matching', '']] },
  { zone: ['On a PCI Express link', 'Sur un lien PCI Express'], note: ['Packets, and the rules for exchanging them.', 'Des paquets, et les règles pour les échanger.'], parts: [['pcie-link', '×16'], ['link-training', 'LTSSM'], ['enumeration', ''], ['tlp', 'TLP']] },
  { zone: ['On a single lane', 'Sur une seule voie'], note: ['What becomes of the bits in the copper.', 'Ce que deviennent les bits dans le cuivre.'], parts: [['serdes', 'SerDes'], ['differential-pair', 'D+ · D−'], ['ac-coupling', '≈ 220 nF'], ['equalization', 'FFE · CTLE · DFE'], ['eye-diagram', '']] },
]

export const motherboardConfig: DocConfig = { page: 'hardware/motherboard', prefix: 'motherboard', families: FAMILIES, zones: ZONES, words: (lang) => motherboardWords(lang) }

export function motherboardWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a motherboard, from the button to the signal.', 'Anatomie d’une carte mère, du bouton au signal.'),
    lede: t('What a motherboard does, level by level: the board and its connectors, power coming up, the first code that runs, the layers of the circuit board, and the signal of a single PCI Express lane. Followed through one start-up, with a drawing at each level.', 'Ce que fait une carte mère, niveau par niveau : la carte et ses connecteurs, l’arrivée du courant, le premier code exécuté, les couches du circuit imprimé, et le signal d’une seule voie PCI Express. Suivi à travers un démarrage, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a motherboard really works inside.', 'Écrit par Claude pour voir comment une carte mère fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one start-up', 'étapes d’un démarrage') },
    journeyTitle: t('One start-up, from the button to the signal', 'Un démarrage, du bouton au signal'),
    mapTitle: t('Map of a motherboard', 'Plan d’une carte mère'),
    mapIntro: t('The motherboard at each zoom level. Each name leads to its card; the small label is a common name, a size or a standard.', 'La carte mère à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une norme.'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the start-up, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans le démarrage, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this start-up', 'Pour ce démarrage'),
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
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a motherboard designer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between makers, between Intel and AMD, and from one generation to the next.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de cartes mères. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient entre fabricants, entre Intel et AMD, et d’une génération à l’autre.'),
    why: t('After each component, there was still what links them. The maker of this site wanted to see what happens between the button and the first instruction, and what becomes of a bit in a copper trace.', 'Après chaque composant, il restait ce qui les relie. L’auteur de ce site voulait voir ce qui se passe entre le bouton et la première instruction, et ce que devient un bit dans une piste de cuivre.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one start-up, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’un démarrage, pour que fiches, étapes et dessins se répondent.'),
      t('Agents wrote the cards in parallel, by family, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Des agents ont écrit les fiches en parallèle, par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the board manual or the PCI Express specification before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans le manuel de la carte ou la norme PCI Express avant de t’y fier.'),
  }
}
