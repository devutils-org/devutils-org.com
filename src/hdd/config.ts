// The hard drive anatomy page's words: titles, families and labels, from the case of the drive to a single magnetic grain.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'body', color: '#f2c46d', name: ['The case and the platters', 'Le boîtier et les plateaux'], line: ['What turns, and what keeps it out of harm.', 'Ce qui tourne, et ce qui le protège.'] },
  { id: 'arm', color: '#ff8fab', name: ['The arm', 'Le bras'], line: ['One block, one coil, eighteen heads.', 'Un bloc, une bobine, dix-huit têtes.'] },
  { id: 'request', color: '#a9abff', name: ['The request and the electronics', 'La demande et l’électronique'], line: ['From a sector number to an order for the arm.', 'D’un numéro de secteur à un ordre pour le bras.'] },
  { id: 'track', color: '#82e9ff', name: ['Finding the place', 'Trouver l’endroit'], line: ['Tracks, sectors, and the two long waits.', 'Des pistes, des secteurs et les deux longues attentes.'] },
  { id: 'head', color: '#5fe0b5', name: ['The head and the surface', 'La tête et la surface'], line: ['One nanometre between two moving parts.', 'Un nanomètre entre deux pièces en mouvement.'] },
  { id: 'grain', color: '#d0a8ff', name: ['Grains and signal', 'Les grains et le signal'], line: ['Tiny magnets, a shaky curve, correct bytes.', 'De petits aimants, une courbe tremblante, des octets justes.'] },
  { id: 'budget', color: '#c9d1e8', name: ['Speed and variants', 'La vitesse et les variantes'], line: ['What it costs, and what is done about it.', 'Ce que cela coûte, et ce qu’on en fait.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  enclosure: '147 × 102 × 26', helium: 'He', platter: '× 9', spindle: '7 200', 'drive-board': '5 V · 12 V', actuator: '× 18', ramp: '600 000',
  sata: '6 Gbit/s', cache: '512 MB', 'command-queue': '32', track: '≈ 50 nm', sector: '4 096', servo: '≈ 20 µs', seek: '≈ 8 ms', settling: '≈ 1 ms',
  rotation: '4.17 ms', slider: '0.85 mm', clearance: '≈ 1 nm', reader: '≈ 40 nm', 'magnetic-film': 'CoCrPt', overcoat: 'C', grain: '≈ 8 nm',
  'magnetic-bit': '↑ ↓', 'thermal-stability': '≈ 60 kT', 'read-signal': 'mV', ecc: 'LDPC', 'latency-budget': '12.3 ms', sequential: '≈ 240 MB/s',
  'ssd-gap': '≈ × 100', shingled: 'SMR', hamr: '≈ 450 °C', 'dual-actuator': '2 ×',
}

export const hddConfig: DocConfig = { page: 'hardware/hdd', prefix: 'hdd', families: FAMILIES, labels: LABELS, words: (lang) => hddWords(lang) }

export function hddWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a hard drive, from the request to the magnetic grain.', 'Anatomie d’un disque dur, de la demande au grain magnétique.'),
    lede: t('What happens in a hard drive, level by level: the platters and the arm under the lid, the board that takes the request, the arm looking for its track, the head flying a nanometre above the metal, and the magnetic grains that hold the bits. Followed through one random 4 KiB read, with a drawing at each level. It also shows why so much software avoids asking for data at random.', 'Ce qui se passe dans un disque dur, niveau par niveau : les plateaux et le bras sous le capot, la carte qui reçoit la demande, le bras qui cherche sa piste, la tête qui vole à un nanomètre du métal, et les grains magnétiques qui gardent les bits. Suivi à travers une seule lecture de 4 Kio au hasard, avec un dessin à chaque niveau. On y voit aussi pourquoi tant de logiciels évitent de demander des données au hasard.'),
    journeyTitle: t('One random read, from the request to the grains and back', 'Une lecture au hasard, de la demande aux grains et retour'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the read, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la lecture, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this read', 'Pour cette lecture'),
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
