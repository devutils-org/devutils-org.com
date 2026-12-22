// The network card anatomy page's words: titles, families, the map from the fibre to the socket,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'card', color: '#f2c46d', name: ['The card', 'La carte'], line: ['What gets plugged into the server.', 'Ce qu’on branche dans le serveur.'] },
  { id: 'line', color: '#82e9ff', name: ['The line and the light', 'La ligne et la lumière'], line: ['The fibre, and what turns light into current.', 'La fibre, et ce qui change la lumière en courant.'] },
  { id: 'signal', color: '#d0a8ff', name: ['From signal to bits', 'Du signal aux bits'], line: ['Finding 0s and 1s in a damaged wave.', 'Retrouver des 0 et des 1 dans une onde abîmée.'] },
  { id: 'controller', color: '#a9abff', name: ['The Ethernet controller', 'Le contrôleur Ethernet'], line: ['Checking the frame, reading it and choosing its queue.', 'Vérifier la trame, la lire et choisir sa file.'] },
  { id: 'host', color: '#5fe0b5', name: ['Into the server memory', 'Vers la mémoire du serveur'], line: ['Dropping the packet in the right place, then raising the alarm.', 'Déposer le paquet au bon endroit, puis prévenir.'] },
  { id: 'kernel', color: '#ff8fab', name: ['In the Linux kernel', 'Dans le noyau Linux'], line: ['From the raw buffer to the program.', 'Du tampon brut jusqu’au programme.'] },
  { id: 'ideas', color: '#c9d1e8', name: ['Going faster', 'Aller plus vite'], line: ['What people do when the traffic outruns the kernel.', 'Ce qu’on fait quand le débit dépasse le noyau.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'nic-card': '2 × 25 GbE', 'edge-connector': '×8', 'nic-firmware': 'flash', fiber: 'OM4', transceiver: '25GBASE-SR', laser: '850 nm',
  photodiode: 'GaAs', amplifier: 'TIA', 'copper-port': 'BASE-T', equalizer: 'CTLE · DFE', 'clock-recovery': 'CDR', 'line-coding': '64b/66b',
  fec: 'RS-FEC', 'ethernet-controller': 'ASIC', frame: 'IEEE 802.3', 'checksum-offload': 'TSO · LRO', rss: 'RSS', 'rx-fifo': 'SRAM',
  'sr-iov': 'SR-IOV', 'pcie-link': 'PCIe 4.0', 'packet-buffers': 'page pool', doorbell: 'doorbell', napi: 'softirq', gro: 'GRO',
  'system-call': 'recv()', 'packet-rate': 'Mpps', 'kernel-bypass': 'DPDK · XDP', rdma: 'RoCE', smartnic: 'DPU',
}

export const nicConfig: DocConfig = { page: 'hardware/nic', prefix: 'nic', families: FAMILIES, labels: LABELS, words: (lang) => nicWords(lang) }

export function nicWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a network card, from the fibre to the socket.', 'Anatomie d’une carte réseau, de la fibre au socket.'),
    lede: t('What happens when a packet arrives, level by level: the card and its port, the optical module, the Ethernet controller, the ring shared in memory, and the kernel. Followed through one packet, with a drawing at each level.', 'Ce qui se passe quand un paquet arrive, niveau par niveau : la carte et son port, le module optique, le contrôleur Ethernet, l’anneau partagé en mémoire, et le noyau. Suivi à travers un seul paquet, avec un dessin à chaque niveau.'),
    journeyTitle: t('One packet, from the fibre to the socket', 'Un paquet, de la fibre au socket'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in receiving a packet, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la réception d’un paquet, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For one packet', 'Pour un paquet'),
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
