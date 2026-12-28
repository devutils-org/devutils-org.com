// The hardware view's words: titles, families, the anatomy of a computer,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { Manual } from '../doc/manual.ts'
import { componentsIndex } from '../components/contents.ts'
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

export const hardwareManual: Manual = {
  story: ['The path of a request', 'Le trajet d’une requête'],
  storyTitle: ['The path of a request, drawn', 'Le trajet d’une requête, en schémas'],
  items: ['components', 'composants'],
  drawn: true,
  label: ['Connection', 'Liaison'],
  extra: componentsIndex,
  parts: [
    ['how', ['How it works', 'Fonctionnement']],
    ['role', ['In a request', 'Dans une requête']],
    ['ideas', ['Inside', 'Ce qu’il y a dedans']],
    ['landmarks', ['Orders of magnitude', 'Ordres de grandeur']],
    ['belief', ['Common belief', 'Idée reçue']],
    ['practice', ['In practice', 'Dans la pratique']],
    ['related', ['Wired to', 'Relié à']],
    ['further', ['Further reading', 'Pour aller plus loin']],
  ],
}

export const hardwareConfig: DocConfig = { page: 'hardware', prefix: 'hw', families: FAMILIES, labels: LABELS, words: (lang) => hardwareWords(lang) }

export function hardwareWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Hardware, from the chip to the request.', 'Le matériel, de la puce à la requête.'),
    lede: t('What is inside a computer, how the parts are wired together, and which ones work when a page is requested, from the keyboard to the server and back.', 'Ce qu’il y a dans un ordinateur, comment les pièces sont reliées, et lesquelles travaillent quand on demande une page, du clavier au serveur et retour.'),
    journeyTitle: t('Behind one request', 'Derrière une requête'),
  }
}
