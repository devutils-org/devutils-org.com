// The hardware view's words: titles, families, the anatomy of a computer,
// and how the page was made, with the request that started it.

import type { Lang } from '../i18n.ts'
import type { Family } from './types.ts'

export const PROMPT = `En lisant sur la partie réseau de l'ingénieur système, j'ai vu que ça parlait un peu de carte réseau et tout, et en fait ça m'a donné envie d'avoir une documentation plus complète sur le matériel. L'idée c'est d'avoir une section peut-être qui s'appelle matériel, et en fait ce qui va détailler le matériel en fait des ordinateurs. Que tout le monde soit un peu plus au courant de ce que c'est un CPU, de ce que c'est une carte réseau, de ce que c'est la RAM, de ce que c'est le disque, etc. etc. Peut-être même toucher aux devices qui sont dans l'embarqué. Je veux un truc assez exhaustif pour que on réalise un peu mieux tout ce qui se trame derrière une requête banale. Toutes les ressources qu'on doit travailler ensemble pour l'avoir.`

export const PROMPT_EN = `Reading the networking part of systems engineering, I saw it talked a bit about network cards and so on, and it made me want a fuller documentation of hardware. The idea is to have a section, maybe called hardware, that details the hardware of computers. So that everyone knows a bit better what a CPU is, what a network card is, what RAM is, what the disk is, and so on. Maybe even touch on the devices found in embedded systems. I want something fairly exhaustive, so that we better realise everything that goes on behind an ordinary request. All the resources that have to work together to get it.`

export const FAMILIES: { id: Family; color: string; name: readonly [string, string]; line: readonly [string, string] }[] = [
  { id: 'compute', color: '#a9abff', name: ['Compute', 'Calcul'], line: ['The chips that run instructions.', 'Les puces qui exécutent les instructions.'] },
  { id: 'memory', color: '#82e9ff', name: ['Memory', 'Mémoire'], line: ['Where running programs keep their data, fast and volatile.', 'Là où les programmes en cours gardent leurs données, vite et sans les garder hors tension.'] },
  { id: 'storage', color: '#5fe0b5', name: ['Storage', 'Stockage'], line: ['Where data stays when the power goes.', 'Là où les données restent quand le courant s’en va.'] },
  { id: 'board', color: '#f2c46d', name: ['Motherboard and buses', 'Carte mère et bus'], line: ['The wiring and the rules by which parts talk.', 'Le câblage et les règles par lesquelles les pièces se parlent.'] },
  { id: 'network', color: '#7fd0ff', name: ['Network', 'Réseau'], line: ['From the network card to the fibre under the sea.', 'De la carte réseau à la fibre sous la mer.'] },
  { id: 'power', color: '#ffb38a', name: ['Power and cooling', 'Alimentation et refroidissement'], line: ['The energy that comes in, and the heat that must go out.', 'L’énergie qui entre, et la chaleur qui doit sortir.'] },
  { id: 'firmware', color: '#ff8fab', name: ['Firmware and security chips', 'Firmware et puces de sécurité'], line: ['The small chips and code that start and watch the machine.', 'Les petites puces et le code qui démarrent et surveillent la machine.'] },
  { id: 'peripherals', color: '#d0a8ff', name: ['Peripherals', 'Périphériques'], line: ['What a person touches, sees and hears.', 'Ce qu’une personne touche, voit et entend.'] },
  { id: 'datacenter', color: '#c9d1e8', name: ['Datacenter', 'Datacenter'], line: ['Where the other end of the request lives.', 'Là où vit l’autre bout de la requête.'] },
  { id: 'embedded', color: '#9fe8c2', name: ['Embedded', 'Embarqué'], line: ['The small computers inside objects.', 'Les petits ordinateurs cachés dans les objets.'] },
]

// the anatomy of a laptop or a desktop: zones, and in each the parts with the link that wires them
export const ANATOMY: { zone: readonly [string, string]; note: readonly [string, string]; parts: [string, string][] }[] = [
  { zone: ['The processor package', 'Le boîtier du processeur'], note: ['One chip, several cores sharing caches; it holds the memory controller and the main PCIe lanes.', 'Une puce, plusieurs cœurs qui partagent des caches ; elle contient le contrôleur mémoire et les principales lignes PCIe.'], parts: [['cpu', ''], ['cpu-core', ''], ['cpu-cache', ''], ['mmu-tlb', ''], ['memory-controller', '']] },
  { zone: ['Wired straight to the processor', 'Branché directement au processeur'], note: ['The fastest links on the board, a few centimetres long.', 'Les liens les plus rapides de la carte, longs de quelques centimètres.'], parts: [['ram', 'DDR'], ['gpu', 'PCIe ×16'], ['ssd', 'PCIe ×4 · NVMe'], ['chipset', 'DMI / PCIe']] },
  { zone: ['Behind the chipset', 'Derrière le chipset'], note: ['Slower devices, gathered by the chipset and passed on to the processor.', 'Les périphériques plus lents, rassemblés par le chipset et relayés au processeur.'], parts: [['wifi', 'PCIe'], ['nic', 'PCIe'], ['usb', ''], ['keyboard', 'USB / EC'], ['pointing', 'USB / I²C'], ['camera', 'USB / MIPI'], ['sata', ''], ['hdd', 'SATA'], ['audio', 'HDA'], ['firmware-flash', 'SPI'], ['tpm', 'SPI / LPC'], ['embedded-controller', 'eSPI / LPC']] },
  { zone: ['Everywhere at once', 'Partout à la fois'], note: ['What every other part needs to run at all.', 'Ce dont chaque autre pièce a besoin pour fonctionner.'], parts: [['motherboard', ''], ['psu', ''], ['battery-pmic', ''], ['vrm', ''], ['clock', ''], ['dma', ''], ['interrupt-controller', ''], ['uefi', ''], ['cooling', '']] },
  { zone: ['Outside the box', 'Hors du boîtier'], note: ['Where the request leaves the machine, and where it is shown.', 'Là où la requête quitte la machine, et là où elle s’affiche.'], parts: [['display', 'HDMI / DP / eDP'], ['access-point', 'radio'], ['internet-box', ''], ['fiber', ''], ['router', ''], ['server', '']] },
]

export function hardwareWords(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    t,
    title: t('Hardware, from the chip to the request.', 'Le matériel, de la puce à la requête.'),
    lede: t('What a CPU, RAM, a disk, a network card and the rest really are, how they are wired together, and everything that works, from the keyboard to a server and back, behind one ordinary request. Small embedded devices included.', 'Ce que sont vraiment un CPU, la RAM, un disque, une carte réseau et tout le reste, comment ils sont reliés, et tout ce qui travaille, du clavier jusqu’à un serveur et retour, derrière une requête banale. Petits appareils embarqués compris.'),
    aiNote: t('Written by Claude from one request, to understand the hardware behind software.', 'Écrit par Claude à partir d’une seule demande, pour comprendre le matériel derrière le logiciel.'),
    figs: { cards: t('components', 'composants'), families: t('families', 'familles'), steps: t('steps behind one request', 'étapes derrière une requête') },
    journeyTitle: t('Behind one request', 'Derrière une requête'),
    anatomyTitle: t('Anatomy of a computer', 'Anatomie d’un ordinateur'),
    anatomyIntro: t('Who is wired to what inside a laptop or a desktop. Each name leads to its card; the small label is the link that carries the data.', 'Qui est branché à quoi dans un portable ou un PC. Chaque nom mène à sa fiche ; la petite étiquette est le lien qui transporte les données.'),
    catalogTitle: t('Every component', 'Tous les composants'),
    catalogIntro: t('One card per component, by family: what it is, how it works, its part in a request, what is inside, a few orders of magnitude and what it is wired to.', 'Une fiche par composant, par famille : ce que c’est, comment ça marche, son rôle dans une requête, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi il est relié.'),
    inRequest: t('In a request', 'Dans une requête'),
    inside: t('Inside', 'Dedans'),
    numbers: t('Orders of magnitude', 'Ordres de grandeur'),
    links: t('Wired to', 'Relié à'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    hw: t('Hardware at work', 'Matériel en jeu'),
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text was written by Claude (Anthropic), not by a hardware engineer. It is a guide for finding your way, not a reference: the orders of magnitude are rough, and products change every year.', 'Cette page a été générée par IA. Ses textes ont été écrits par Claude (Anthropic), pas par un ingénieur matériel. C’est un guide pour s’orienter, pas une référence : les ordres de grandeur sont approximatifs, et les produits changent chaque année.'),
    why: t('While reading about networking in the Systems engineering view, the maker of this site wanted a fuller documentation of hardware: what each part of a computer is, embedded devices included, and everything that has to work together behind one ordinary request. The request is shown below as it was typed.', 'En lisant la partie réseau de la vue Ingénierie système, l’auteur de ce site a voulu une documentation plus complète du matériel : ce qu’est chaque pièce d’un ordinateur, appareils embarqués compris, et tout ce qui doit travailler ensemble derrière une requête banale. La demande est donnée plus bas telle qu’elle a été tapée.'),
    how: [
      t('Claude Opus 5.5, in Claude Code, fixed the list of components and their ids, so that cards and the journey point at each other.', 'Claude Opus 5.5, dans Claude Code, a fixé la liste des composants et leurs identifiants, pour que les fiches et le trajet se répondent.'),
      t('Eight agents wrote in parallel: seven took a family of components each, one the journey of the request.', 'Huit agents ont écrit en parallèle : sept avaient chacun une famille de composants, un le trajet de la requête.'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library; more agents translated the French into English.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque ; d’autres agents ont traduit le français en anglais.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers, products and resources were not reviewed line by line by a person: check a figure in the maker’s documentation before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Chiffres, produits et ressources n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans la documentation du constructeur avant de t’y fier.'),
  }
}
