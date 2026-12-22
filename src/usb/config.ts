// The USB and Thunderbolt anatomy page's words: titles, families and the small labels of the parts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'connector', color: '#f2c46d', name: ['The port and the plug', 'La prise et la fiche'], line: ['24 gold contacts, two ways in.', '24 contacts dorés, deux sens possibles.'] },
  { id: 'cable', color: '#ff8fab', name: ['The cable', 'Le câble'], line: ['The same plug, very different wires.', 'La même fiche, des fils très différents.'] },
  { id: 'power', color: '#5fe0b5', name: ['Power', 'Le courant'], line: ['From 0 V to 48 V, decided over one wire.', 'De 0 à 48 V, décidés sur un seul fil.'] },
  { id: 'link', color: '#82e9ff', name: ['The fast link', 'La liaison rapide'], line: ['Bits, their coding and their packets.', 'Les bits, leur codage et leurs paquets.'] },
  { id: 'host', color: '#a9abff', name: ['Inside the laptop', 'Dans le portable'], line: ['Who gives the orders, and how a stranger becomes a drive.', 'Qui donne les ordres, et comment un inconnu devient un disque.'] },
  { id: 'storage', color: '#d0a8ff', name: ['The drive', 'Le disque'], line: ['An SSD, a translator and their manners.', 'Un SSD, un traducteur et leurs usages.'] },
  { id: 'names', color: '#c9d1e8', name: ['USB, USB4, Thunderbolt', 'USB, USB4, Thunderbolt'], line: ['What the names promise, and what they do not.', 'Ce que les noms promettent, et ce qu’ils ne promettent pas.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'usb-c-port': '8.3 × 2.6 mm', 'usb-c-plug': '10 000 ×', 'contact-rows': 'A1–B12', 'mating-order': '1 · 2', 'high-speed-contacts': 'TX · RX', 'usb2-pair': 'D+ · D−',
  'cc-contacts': 'CC1 · CC2', 'usb-c-cable': '1 m', 'cable-kinds': 'Gb/s · W', 'high-speed-pair': '90 Ω', lanes: '×1 · ×2', 'e-marker': 'VCONN',
  'cc-resistors': '5.1 kΩ', 'port-controller': '100–200 ms', 'power-switch': 'VBUS', 'power-delivery': '240 W', 'drive-converter': '5 → 3.3 V',
  'receiver-detection': 'LFPS', 'link-training': 'TSEQ', 'differential-signal': '0.1 ns', equalization: '23 dB', 'line-coding': '128b/132b', 'usb-packet': '1 024', 'real-throughput': '≈ 1 GB/s',
  'host-controller': 'xHCI', enumeration: '1–127', descriptors: '18 · 42 · 121', 'transfer-ring': '16', 'class-driver': '8 · 6 · 98',
  'bridge-chip': 'USB ↔ PCIe', 'nvme-ssd': 'M.2', uasp: '4', 'usb-names': '5 · 10 · 20', usb4: '40 · 80', thunderbolt: '4 · 5', 'display-mode': 'DisplayPort', 'older-plugs': 'USB-A',
}

export const usbConfig: DocConfig = { page: 'hardware/usb', prefix: 'usb', families: FAMILIES, labels: LABELS, words: (lang) => usbWords(lang) }

export function usbWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of USB and Thunderbolt, from the plug to the first byte.', 'Anatomie de l’USB et du Thunderbolt, de la fiche au premier octet.'),
    lede: t('What happens when a drive is plugged into a USB-C port, level by level: the plug and the opened drive, the 24 contacts, the wire that switches the power on, the shielded pairs in the cable, then the controller and the memory of the laptop. Followed through one external SSD, from the first contact to the first byte copied, with a drawing at each level.', 'Ce qui se passe quand on branche un disque sur un port USB-C, niveau par niveau : la fiche et le disque ouvert, les 24 contacts, le fil qui fait venir le courant, les paires blindées du câble, puis le contrôleur et la mémoire du portable. Suivi à travers un SSD externe, du premier contact au premier octet copié, avec un dessin à chaque niveau.'),
    journeyTitle: t('One external drive, from the plug to the first byte', 'Un disque externe, de la fiche au premier octet'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in this plug-in, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans ce branchement, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this drive', 'Pour ce disque'),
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
