// The hardware view's words: titles, families, the anatomy of a computer,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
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

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  ram: 'DDR', gpu: 'PCIe ×16', ssd: 'PCIe ×4 · NVMe', chipset: 'DMI / PCIe', wifi: 'PCIe', nic: 'PCIe',
  keyboard: 'USB / EC', pointing: 'USB / I²C', camera: 'USB / MIPI', hdd: 'SATA', audio: 'HDA', 'firmware-flash': 'SPI',
  tpm: 'SPI / LPC', 'embedded-controller': 'eSPI / LPC', display: 'HDMI / DP / eDP', 'access-point': 'radio',
}

export const hardwareConfig: DocConfig = { page: 'hardware', prefix: 'hw', families: FAMILIES, labels: LABELS, words: (lang) => hardwareWords(lang) }

export function hardwareWords(lang: Lang): DocWords & { t: (en: string, fr: string) => string } {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    t,
    title: t('Hardware, from the chip to the request.', 'Le matériel, de la puce à la requête.'),
    lede: t('What a CPU, RAM, a disk, a network card and the rest really are, how they are wired together, and everything that works, from the keyboard to a server and back, behind one ordinary request. Small embedded devices included.', 'Ce que sont vraiment un CPU, la RAM, un disque, une carte réseau et tout le reste, comment ils sont reliés, et tout ce qui travaille, du clavier jusqu’à un serveur et retour, derrière une requête banale. Petits appareils embarqués compris.'),
    journeyTitle: t('Behind one request', 'Derrière une requête'),
    catalogTitle: t('Every component', 'Tous les composants'),
    catalogIntro: t('One card per component, by family: what it is, how it works, its part in a request, what is inside, a few orders of magnitude and what it is wired to.', 'Une fiche par composant, par famille : ce que c’est, comment ça marche, son rôle dans une requête, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi il est relié.'),
    focus: t('In a request', 'Dans une requête'),
    inside: t('Inside', 'Dedans'),
    numbers: t('Orders of magnitude', 'Ordres de grandeur'),
    links: t('Wired to', 'Relié à'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Hardware at work', 'Matériel en jeu'),
    avoid: '',
    code: '',
    xref: t('On other pages', 'Sur d’autres pages'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}
