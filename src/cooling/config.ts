// The cooler anatomy page's words: titles, families and the small labels of its parts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'silicon', color: '#ff8fab', name: ['In the silicon', 'Dans le silicium'], line: ['Where the heat is born, and what measures it.', 'Là où naît la chaleur, et ce qui la mesure.'] },
  { id: 'stack', color: '#f2c46d', name: ['From the chip to the base', 'De la puce à la base'], line: ['Solder, copper and paste, pressed together.', 'Soudure, cuivre et pâte, serrés ensemble.'] },
  { id: 'pipe', color: '#82e9ff', name: ['The heat pipe', 'Le caloduc'], line: ['Water that evaporates, condenses and comes back.', 'De l’eau qui s’évapore, se condense et revient.'] },
  { id: 'air', color: '#5fe0b5', name: ['Metal, air and case', 'Le métal, l’air et le boîtier'], line: ['Fins, a fan, and a way out to the room.', 'Des ailettes, un ventilateur, et une sortie vers la pièce.'] },
  { id: 'laws', color: '#a9abff', name: ['How heat is counted', 'Compter la chaleur'], line: ['Degrees per watt, and joules per degree.', 'Des degrés par watt, et des joules par degré.'] },
  { id: 'control', color: '#d0a8ff', name: ['Watching and reacting', 'Surveiller et réagir'], line: ['Blow harder, slow down, or stop.', 'Souffler plus fort, ralentir, ou s’arrêter.'] },
  { id: 'variants', color: '#c9d1e8', name: ['Other ways to cool', 'Refroidir autrement'], line: ['Water, flat chambers, tanks, or no fan at all.', 'De l’eau, des chambres plates, des cuves, ou aucun ventilateur.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'switching-heat': '≈ 1 fJ', 'power-density': '0.5 W/mm²', 'hot-spot': '72 °C', 'silicon-die': '257 mm²', 'thermal-sensor': '−2 mV/°C',
  'solder-layer': 'In', 'heat-spreader': '3 mm', 'thermal-paste': '40 µm', 'cooler-base': 'Cu', 'mounting-pressure': '≈ 300 N',
  'heat-pipe': '6 mm', wick: '≈ 40 µm', 'working-fluid': 'H₂O', evaporation: '0.4 mg/J', 'vapour-flow': '7 m/s', condensation: '38 °C', 'capillary-limit': '≈ 35 W',
  'fin-stack': '0.6 m²', 'boundary-layer': '8.5 °C', fan: '120 mm', 'static-pressure': 'Pa', 'air-warming': 'ΔT = P/ρcQ', 'case-airflow': '90 m³/h', 'room-air': '22 °C',
  'thermal-resistance': '°C/W', 'thermal-budget': '48 °C', 'thermal-mass': 'J/°C', 'fan-signal': 'PWM', 'power-limit': 'PL1 · PL2', throttling: '100 °C', 'emergency-stop': '≈ 125 °C',
}

export const coolingConfig: DocConfig = { page: 'hardware/cooling', prefix: 'cooling', families: FAMILIES, labels: LABELS, words: (lang) => coolingWords(lang) }

export function coolingWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a cooler, from the transistor to the air of the room.', 'Anatomie d’un refroidissement, du transistor à l’air de la pièce.'),
    lede: t('What happens to the heat of a desktop processor, level by level: the hot spot in the silicon, the metal and paste pressed on top of it, the water that boils in a heat pipe, the fins and their fan, then the case and the room. Followed through one joule of heat, with a drawing at each level.', 'Ce que devient la chaleur d’un processeur de bureau, niveau par niveau : le point chaud dans le silicium, le métal et la pâte serrés dessus, l’eau qui bout dans un caloduc, les ailettes et leur ventilateur, puis le boîtier et la pièce. Suivi à travers un joule de chaleur, avec un dessin à chaque niveau.'),
    journeyTitle: t('One joule, from the transistor to the room', 'Un joule, du transistor à la pièce'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the journey of the joule, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans le trajet du joule, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this joule', 'Pour ce joule'),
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
