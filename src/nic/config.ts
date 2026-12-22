// The network card anatomy page's words: titles, families, the map from the fibre to the socket,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'card', color: '#f2c46d', name: ['The card', 'La carte'], line: ['What gets plugged into the server.', 'Ce qu’on branche dans le serveur.'] },
  { id: 'line', color: '#82e9ff', name: ['The line and the light', 'La ligne et la lumière'], line: ['The fibre, and what turns light into current.', 'La fibre, et ce qui change la lumière en courant.'] },
  { id: 'signal', color: '#d0a8ff', name: ['From signal to bits', 'Du signal aux bits'], line: ['Finding 0s and 1s in a damaged wave.', 'Retrouver des 0 et des 1 dans une onde abîmée.'] },
  { id: 'controller', color: '#a9abff', name: ['The Ethernet controller', 'Le contrôleur Ethernet'], line: ['Checking the frame, reading it and choosing its queue.', 'Vérifier la trame, la lire et choisir sa file.'] },
  { id: 'host', color: '#5fe0b5', name: ['Into the server memory', 'Vers la mémoire du serveur'], line: ['Dropping the packet in the right place, then raising the alarm.', 'Déposer le paquet au bon endroit, puis prévenir.'] },
  { id: 'kernel', color: '#ff8fab', name: ['In the Linux kernel', 'Dans le noyau Linux'], line: ['From the raw buffer to the program.', 'Du tampon brut jusqu’au programme.'] },
  { id: 'ideas', color: '#c9d1e8', name: ['Going faster', 'Aller plus vite'], line: ['What people do when the traffic outruns the kernel.', 'Ce qu’on fait quand le débit dépasse le noyau.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['The card in the server', 'La carte dans le serveur'], note: ['What you see with the lid off.', 'Ce qui se voit quand on ouvre le capot.'], parts: [['nic-card', '2 × 25 GbE'], ['sfp-cage', ''], ['edge-connector', '×8'], ['card-power', ''], ['nic-firmware', 'flash']] },
  { zone: ['In the optical module', 'Dans le module optique'], note: ['Light goes in, current comes out.', 'La lumière entre, du courant sort.'], parts: [['fiber', 'OM4'], ['transceiver', '25GBASE-SR'], ['laser', '850 nm'], ['photodiode', 'GaAs'], ['amplifier', 'TIA'], ['copper-port', 'BASE-T']] },
  { zone: ['At the chip’s input', 'À l’entrée de la puce'], note: ['A wave becomes a stream of bits.', 'Une onde devient une suite de bits.'], parts: [['serdes', ''], ['equalizer', 'CTLE · DFE'], ['clock-recovery', 'CDR'], ['line-coding', '64b/66b'], ['fec', 'RS-FEC']] },
  { zone: ['In the Ethernet controller', 'Dans le contrôleur Ethernet'], note: ['The path of the frame, block after block.', 'Le chemin de la trame, bloc après bloc.'], parts: [['ethernet-controller', 'ASIC'], ['mac', ''], ['frame', 'IEEE 802.3'], ['parser', ''], ['mac-filter', ''], ['checksum-offload', 'TSO · LRO'], ['rss', 'RSS'], ['rx-fifo', 'SRAM'], ['sr-iov', 'SR-IOV']], wide: true },
  { zone: ['Between the card and memory', 'Entre la carte et la mémoire'], note: ['A ring shared by the card and the kernel.', 'Un anneau partagé par la carte et le noyau.'], parts: [['pcie-link', 'PCIe 4.0'], ['dma-engine', ''], ['rx-ring', ''], ['descriptor', ''], ['packet-buffers', 'page pool'], ['doorbell', 'doorbell'], ['msi-x', ''], ['interrupt-moderation', '']], wide: true },
  { zone: ['In the kernel', 'Dans le noyau'], note: ['Headers taken off one by one.', 'Des en-têtes qu’on retire un par un.'], parts: [['driver', ''], ['napi', 'softirq'], ['sk-buff', ''], ['gro', 'GRO'], ['tcp-ip', ''], ['socket-buffer', ''], ['system-call', 'recv()']] },
  { zone: ['Beyond', 'Au-delà'], note: ['Other ways of handling the traffic.', 'D’autres façons de traiter le trafic.'], parts: [['packet-rate', 'Mpps'], ['kernel-bypass', 'DPDK · XDP'], ['rdma', 'RoCE'], ['smartnic', 'DPU']] },
]

export const nicConfig: DocConfig = { page: 'hardware/nic', prefix: 'nic', families: FAMILIES, zones: ZONES, words: (lang) => nicWords(lang) }

export function nicWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a network card, from the fibre to the socket.', 'Anatomie d’une carte réseau, de la fibre au socket.'),
    lede: t('What happens when a packet arrives, level by level: the card and its port, the optical module, the Ethernet controller, the ring shared in memory, and the kernel. Followed through one packet, with a drawing at each level.', 'Ce qui se passe quand un paquet arrive, niveau par niveau : la carte et son port, le module optique, le contrôleur Ethernet, l’anneau partagé en mémoire, et le noyau. Suivi à travers un seul paquet, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a network card really works inside.', 'Écrit par Claude pour voir comment une carte réseau fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one packet', 'étapes d’un paquet') },
    journeyTitle: t('One packet, from the fibre to the socket', 'Un paquet, de la fibre au socket'),
    mapTitle: t('Map of a network receive path', 'Carte d’une réception réseau'),
    mapIntro: t('The path of a packet, at each level. Each name leads to its card; the small label is a common name, a size or a standard.', 'Le chemin d’un paquet, à chaque niveau. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une norme.'),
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
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a network card designer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between makers, link speeds, drivers and kernel versions.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de cartes réseau. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient entre fabricants, débits, pilotes et versions du noyau.'),
    why: t('A packet changes shape five times before it reaches a program: light, current, bits, memory, socket. The maker of this site wanted to see each change.', 'Un paquet change de forme cinq fois avant d’atteindre un programme : lumière, courant, bits, mémoire, socket. L’auteur de ce site voulait voir chaque passage.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one packet, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’un paquet, pour que fiches, étapes et dessins se répondent.'),
      t('Agents wrote the cards in parallel, by family, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Des agents ont écrit les fiches en parallèle, par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the datasheet of the card or the kernel documentation before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans la fiche technique de la carte ou la documentation du noyau avant de t’y fier.'),
  }
}
