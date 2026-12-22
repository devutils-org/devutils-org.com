// The power supply anatomy page's words: titles, families, the map from the socket to the transistor,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'box', color: '#f2c46d', name: ['The box and its connections', 'Le boîtier et ses branchements'], line: ['Where the mains comes in, where the 12 V goes out.', 'Par où entre le secteur, par où sort le 12 V.'] },
  { id: 'primary', color: '#ff8fab', name: ['The mains side', 'Le côté secteur'], line: ['From the 230 V wave to a tank at 400 V.', 'De l’onde à 230 V à un réservoir à 400 V.'] },
  { id: 'isolation', color: '#d0a8ff', name: ['Across the insulation', 'À travers l’isolation'], line: ['How energy and orders cross without a wire.', 'Comment l’énergie et les ordres passent sans fil.'] },
  { id: 'output', color: '#5fe0b5', name: ['The low-voltage side', 'Le côté basse tension'], line: ['12 V, 5 V, 3.3 V, and what watches over them.', 'Le 12 V, le 5 V, le 3,3 V, et ce qui les surveille.'] },
  { id: 'control', color: '#82e9ff', name: ['Regulation', 'La régulation'], line: ['Keeping 12 V whatever happens at either end.', 'Garder 12 V quoi qu’il arrive aux deux bouts.'] },
  { id: 'transistor', color: '#a9abff', name: ['The power transistor', 'Le transistor de puissance'], line: ['A chip crossed from top to bottom by the current.', 'Une puce traversée de haut en bas par le courant.'] },
  { id: 'energy', color: '#c9d1e8', name: ['Energy, heat and danger', 'Énergie, chaleur et danger'], line: ['What is delivered, what is lost, what stays behind.', 'Ce qui est livré, ce qui est perdu, ce qui reste.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'psu-box': 'ATX', 'ac-inlet': 'C14', fan: '≈ 135 mm', 'atx-cables': '24 · EPS', 'connector-12v2x6': '600 W', 'power-rating': '850 W',
  efficiency: '80 PLUS', 'residual-charge': '400 V', 'mains-wave': '230 V · 50 Hz', 'emi-filter': 'EMI', 'power-factor': 'PFC', 'pfc-switch': 'MOSFET',
  'boost-diode': 'SiC', 'bulk-capacitor': '560 µF · 420 V', 'hold-up': '12 ms', 'resonant-tank': 'LLC', transformer: '16 : 1', 'ferrite-core': 'MnZn',
  windings: 'Litz', 'isolation-barrier': '≈ 6–8 mm', 'dc-dc': '5 V · 3.3 V', 'standby-converter': '5VSB', 'power-good': 'PS_ON# · PWR_OK', 'load-step': '+25 A',
  'llc-controller': '≈ 100 kHz', 'power-mosfet': '600 V', superjunction: 'N · P', 'blocking-voltage': '10 V/µm', 'zero-voltage-switching': 'ZVS', 'sic-gan': 'SiC · GaN',
}

export const psuConfig: DocConfig = { page: 'hardware/psu', prefix: 'psu', families: FAMILIES, labels: LABELS, words: (lang) => psuWords(lang) }

export function psuWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a power supply, from the socket to the transistor.', 'Anatomie d’une alimentation, de la prise au transistor.'),
    lede: t('What a PC power supply does, level by level: the opened box, the mains side with its 400 V tank, the border that no wire crosses, the 12 V side, and the inside of one power transistor. Followed through one mains cycle, with a drawing at each level.', 'Ce que fait une alimentation de PC, niveau par niveau : le boîtier ouvert, le côté secteur et son réservoir à 400 V, la frontière qu’aucun fil ne franchit, le côté 12 V, et l’intérieur d’un transistor de puissance. Suivi à travers une période du secteur, avec un dessin à chaque niveau.'),
    journeyTitle: t('One mains cycle, from the socket to a steady 12 V', 'Une période du secteur, de la prise au 12 V stable'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the mains cycle, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la période du secteur, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this mains cycle', 'Pour cette période du secteur'),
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
