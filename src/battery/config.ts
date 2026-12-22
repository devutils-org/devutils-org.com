// The battery anatomy page's words: titles, families, and the small label beside each part.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'power', color: '#f2c46d', name: ['Charging', 'La charge'], line: ['How current gets in, and at what pace.', 'Comment le courant entre, et à quelle allure.'] },
  { id: 'pack', color: '#82e9ff', name: ['The pack', 'Le bloc batterie'], line: ['Four cells in a row, and one plug.', 'Quatre cellules à la file, et une prise.'] },
  { id: 'guard', color: '#5fe0b5', name: ['Watching and measuring', 'Surveiller et mesurer'], line: ['A small board that counts, guesses and cuts off.', 'Une petite carte qui compte, estime et coupe.'] },
  { id: 'cell', color: '#a9abff', name: ['The cell', 'La cellule'], line: ['A rolled ribbon, soaked, in a sealed envelope.', 'Un ruban enroulé et imbibé, dans une enveloppe scellée.'] },
  { id: 'matter', color: '#ff8fab', name: ['Grains and atoms', 'Les grains et les atomes'], line: ['Where the ion lives, and where the electron goes.', 'Où loge l’ion, et par où passe l’électron.'] },
  { id: 'wear', color: '#ff9f6e', name: ['Wear, safety, end of life', 'Usure, sécurité, fin de vie'], line: ['What wears it out, what is dangerous, what can be recovered.', 'Ce qui l’use, ce qui est dangereux, ce qui se récupère.'] },
  { id: 'others', color: '#c9d1e8', name: ['Other batteries', 'Les autres batteries'], line: ['Phones, cars, iron, sodium.', 'Téléphone, voiture, fer, sodium.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'usb-c-charging': '20 V', 'battery-charger': '20 → 15 V', 'cc-cv': '3.2 A · 4.4 V', 'charge-rate': '0.7C', 'battery-pack': '70 Wh', 'watt-hours': 'V × Ah',
  'series-cells': '4S', 'pack-connector': 'SMBus', 'protection-switches': '< 1 ms', 'fuel-gauge': '%', 'sense-resistor': '1 mΩ', 'open-circuit-voltage': '3 → 4.4 V',
  thermistor: '0–45 °C', 'cell-balancing': '≈ 10 mA', 'pouch-cell': '17.5 Wh', 'electrode-roll': '≈ 60 cm', 'current-collectors': 'Cu · Al', separator: '9 µm',
  electrolyte: '≈ 5 ml', 'internal-resistance': '≈ 30 mΩ', 'lithium-ion': 'Li⁺', 'electron-path': 'e⁻', 'layered-oxide': 'LiCoO₂', graphite: 'LiC₆',
  'silicon-anode': 'Si', 'conductive-binder': '1–2 %', 'sei-film': '10–50 nm', aging: '80 %', 'thermal-runaway': '> 130 °C',
  recycling: 'Co · Cu · Li', lfp: '3.2 V', 'sodium-ion': 'Na⁺', 'phone-battery': '≈ 19 Wh', 'car-battery': '50–100 kWh',
}

export const batteryConfig: DocConfig = { page: 'hardware/battery', prefix: 'battery', families: FAMILIES, labels: LABELS, words: (lang) => batteryWords(lang) }

export function batteryWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a battery, one lithium ion there and back.', 'Anatomie d’une batterie, un ion lithium aller et retour.'),
    lede: t('What happens in a laptop battery, level by level: the pack and its charger, the board that watches it, one cell opened up, the grains and the film between them, then the layers of atoms where lithium settles. Followed through one lithium ion, carried across in the evening and back home the next day while its electron runs the computer, with a drawing at each level.', 'Ce qui se passe dans la batterie d’un portable, niveau par niveau : le bloc et son chargeur, la carte qui le surveille, une cellule ouverte, les grains et le film qui les sépare, puis les couches d’atomes où le lithium se loge. Suivi à travers un seul ion lithium, emporté le soir et rentré le lendemain pendant que son électron fait tourner l’ordinateur, avec un dessin à chaque niveau.'),
    journeyTitle: t('One lithium ion, there and back', 'Un ion lithium, aller et retour'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the ion’s trip, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans le voyage de l’ion, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this ion', 'Pour cet ion'),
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
