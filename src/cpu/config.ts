// The CPU anatomy page's words: titles, families, the map of the processor
// from its package to the transistor, and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'package', color: '#f2c46d', name: ['Package, power and clock', 'Boîtier, énergie et horloge'], line: ['What holds the chip, feeds it and cools it.', 'Ce qui tient la puce, l’alimente et la refroidit.'] },
  { id: 'die', color: '#a9abff', name: ['The chip', 'La puce'], line: ['The blocks laid out on the silicon, and how they talk.', 'Les blocs posés sur le silicium, et comment ils se parlent.'] },
  { id: 'frontend', color: '#82e9ff', name: ['Front-end of a core', 'Front-end d’un cœur'], line: ['Guessing, fetching and decoding the next instructions.', 'Deviner, lire et décoder les prochaines instructions.'] },
  { id: 'backend', color: '#5fe0b5', name: ['Execution engine', 'Moteur d’exécution'], line: ['Renaming, waiting, computing and retiring.', 'Renommer, attendre, calculer et retirer.'] },
  { id: 'memory', color: '#d0a8ff', name: ['Caches and memory of a core', 'Caches et mémoire d’un cœur'], line: ['Keeping the data close, and the copies coherent.', 'Garder les données près, et les copies cohérentes.'] },
  { id: 'execution', color: '#ff8fab', name: ['How a core goes fast', 'Comment un cœur va vite'], line: ['The ideas behind every modern core.', 'Les idées derrière tous les cœurs modernes.'] },
  { id: 'silicon', color: '#c9d1e8', name: ['Down to the transistor', 'Jusqu’au transistor'], line: ['Gates, bits and switches a few nanometres wide.', 'Des portes, des bits et des interrupteurs de quelques nanomètres.'] },
]

// the processor at five zoom levels: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['On the motherboard', 'Sur la carte mère'], note: ['What the package gets from the board: power, a clock, and a way out for the heat.', 'Ce que le boîtier reçoit de la carte : du courant, une horloge, et une sortie pour la chaleur.'], parts: [['socket', 'LGA / BGA'], ['package', ''], ['power-delivery', 'VRM'], ['clock', 'PLL'], ['thermal', '']] },
  { zone: ['On the chip', 'Sur la puce'], note: ['The blocks a die holds, and the network that links them.', 'Les blocs que contient une puce, et le réseau qui les relie.'], parts: [['die', ''], ['core', ''], ['l3', ''], ['interconnect', ''], ['imc', 'DDR'], ['io', 'PCIe'], ['igpu', ''], ['power-management', 'DVFS'], ['chiplets', '']], wide: true },
  { zone: ['In a core, the front-end', 'Dans un cœur, le front-end'], note: ['Which instructions come next.', 'Quelles instructions viennent ensuite.'], parts: [['branch-predictor', ''], ['fetch', ''], ['decoder', ''], ['uop-cache', ''], ['isa', 'x86-64 · ARM64']] },
  { zone: ['In a core, the back-end', 'Dans un cœur, le back-end'], note: ['Where the micro-operations wait, run and retire.', 'Là où les micro-opérations attendent, s’exécutent et sont retirées.'], parts: [['rename', ''], ['rob', ''], ['scheduler', ''], ['alu', ''], ['vector-unit', 'SIMD'], ['load-store', ''], ['register-file', ''], ['smt', '']] },
  { zone: ['Around a core, memory', 'Autour d’un cœur, la mémoire'], note: ['From a few cycles away to hundreds.', 'De quelques cycles à des centaines.'], parts: [['l1', ''], ['l2', ''], ['tlb', ''], ['prefetcher', ''], ['coherence', 'MESI']] },
  { zone: ['Ideas that make it fast', 'Les idées qui le rendent rapide'], note: ['None is a block you can point at; all of them shape the core.', 'Aucune n’est un bloc qu’on montre du doigt ; toutes façonnent le cœur.'], parts: [['pipeline', ''], ['superscalar', ''], ['out-of-order', ''], ['speculation', '']] },
  { zone: ['In the silicon', 'Dans le silicium'], note: ['What every block above is made of.', 'Ce dont est fait chaque bloc au-dessus.'], parts: [['adder', ''], ['logic-gate', 'CMOS'], ['flip-flop', ''], ['sram-cell', '6T'], ['transistor', 'FinFET / GAA'], ['process-node', 'nm']], wide: true },
]

export const cpuConfig: DocConfig = { page: 'hardware/cpu', prefix: 'cpu', families: FAMILIES, zones: ZONES, words: (lang) => cpuWords(lang) }

export function cpuWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a CPU, from the socket to the transistor.', 'Anatomie d’un CPU, du socket au transistor.'),
    lede: t('What is inside a processor, level by level: the package on the motherboard, the blocks on the chip, the parts of one core, the pipeline, and the gates and transistors everything is made of. Followed through one instruction, with a drawing at each level.', 'Ce qu’il y a dans un processeur, niveau par niveau : le boîtier sur la carte mère, les blocs sur la puce, les pièces d’un cœur, le pipeline, et les portes et transistors dont tout est fait. Suivi à travers une seule instruction, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a processor really works inside.', 'Écrit par Claude pour voir comment un processeur fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one instruction', 'étapes d’une instruction') },
    journeyTitle: t('One instruction, from the socket to the transistor', 'Une instruction, du socket au transistor'),
    mapTitle: t('Map of a processor', 'Carte d’un processeur'),
    mapIntro: t('The processor at each zoom level. Each name leads to its card; the small label is a common name or standard.', 'Le processeur à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom ou une norme courante.'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in running an instruction, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans l’exécution d’une instruction, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For one instruction', 'Pour une instruction'),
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
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a chip designer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between Intel, AMD, Apple and ARM cores and from one generation to the next.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de puces. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient entre cœurs Intel, AMD, Apple et ARM, et d’une génération à l’autre.'),
    why: t('Reading the Hardware page, the maker of this site wanted to see inside each component, not only what it does: starting with the processor, drawn level by level.', 'En lisant la page Matériel, l’auteur de ce site a voulu voir l’intérieur de chaque composant, pas seulement ce qu’il fait : en commençant par le processeur, dessiné niveau par niveau.'),
    how: [
      t('Claude Opus 5.5, in Claude Code, fixed the list of parts, their ids and the journey of one instruction, so that cards, steps and drawings point at each other.', 'Claude Opus 5.5, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’une instruction, pour que fiches, étapes et dessins se répondent.'),
      t('Agents wrote the cards in parallel, by family, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Des agents ont écrit les fiches en parallèle, par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the maker’s optimisation manual or in a measured source before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans le manuel d’optimisation du constructeur ou dans une source mesurée avant de t’y fier.'),
  }
}
