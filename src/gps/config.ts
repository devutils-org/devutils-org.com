// The GPS receiver anatomy page's words: titles, families, and the small labels beside the parts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'sky', color: '#a9abff', name: ['In the sky', 'Dans le ciel'], line: ['Satellites, their clocks, and the ground that watches over them.', 'Des satellites, leurs horloges, et le sol qui les surveille.'] },
  { id: 'signal', color: '#82e9ff', name: ['The signal', 'Le signal'], line: ['A wave, a public code and a very slow message.', 'Une onde, un code public et un message très lent.'] },
  { id: 'path', color: '#c9d1e8', name: ['On the way', 'En chemin'], line: ['What delays the wave, bends it, covers it or imitates it.', 'Ce qui retarde l’onde, la détourne, la couvre ou l’imite.'] },
  { id: 'phone', color: '#f2c46d', name: ['In the phone', 'Dans le téléphone'], line: ['Antenna, filter, amplifier, crystal and chip.', 'Antenne, filtre, amplificateur, quartz et puce.'] },
  { id: 'receiver', color: '#d0a8ff', name: ['In the chip', 'Dans la puce'], line: ['From the wave to numbers, then to totals.', 'De l’onde aux nombres, puis aux totaux.'] },
  { id: 'measure', color: '#ff8fab', name: ['Finding and measuring', 'Trouver et mesurer'], line: ['The peak that rises out of the noise, and the duration it gives.', 'Le pic qui sort du bruit, et la durée qu’il donne.'] },
  { id: 'position', color: '#5fe0b5', name: ['The position', 'La position'], line: ['Four unknowns, corrections, sensors and a map.', 'Quatre inconnues, des corrections, des capteurs et une carte.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  satellite: 'GPS III', 'atomic-clock': 'Rb', constellation: '≥ 24', relativity: '≈ 38 µs', 'control-segment': '≈ 16', 'other-gnss': 'GNSS',
  'l1-signal': 'L1', 'l5-signal': 'L5', 'ca-code': '2¹⁰ − 1', 'navigation-message': '50 bit/s', 'received-power': '−128 dBm', doppler: '± 5 kHz',
  ionosphere: '≈ 300 km', multipath: '+ 30 m', 'gnss-antenna': 'λ/4 ≈ 48 mm', 'saw-filter': 'SAW', lna: 'LNA', tcxo: 'TCXO', 'gnss-chip': '≈ 4 mW', assistance: 'A-GPS',
  mixer: 'I · Q', adc: 'ADC', 'carrier-wipeoff': 'NCO', 'code-generator': '2 × 10', correlator: '± 1', correlation: 'Σ', acquisition: 'τ × f', 'code-tracking': 'DLL', 'carrier-tracking': 'PLL',
  pseudorange: '≈ 72 ms', 'position-fix': 'x, y, z, t', 'receiver-clock-bias': 'Δt', geometry: 'DOP', differential: 'EGNOS', rtk: '≈ 1 cm', 'sensor-fusion': 'IMU', 'network-location': 'Wi-Fi', 'blue-dot': '68/100',
}

export const gpsConfig: DocConfig = { page: 'hardware/gps', prefix: 'gps', families: FAMILIES, labels: LABELS, words: (lang) => gpsWords(lang) }

export function gpsWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a GPS receiver, from the satellite to the map.', 'Anatomie d’un récepteur GPS, du satellite à la carte.'),
    lede: t('How a phone knows where it is, level by level: the satellites and their atomic clocks, the antenna hidden in the phone’s frame, the chip that listens, the code that rises out of the noise, then the sums that put a blue dot on a map. Followed through one GPS signal, with a drawing at each level.', 'Comment un téléphone sait où il est, niveau par niveau : les satellites et leurs horloges atomiques, l’antenne cachée dans le cadre du téléphone, la puce qui écoute, le code qui sort du bruit, puis le calcul qui pose un point bleu sur une carte. Suivi à travers un signal GPS, avec un dessin à chaque niveau.'),
    journeyTitle: t('One signal, from the satellite to the blue dot', 'Un signal, du satellite au point bleu'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in our signal’s journey, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans le trajet de notre signal, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this signal', 'Pour ce signal'),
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
