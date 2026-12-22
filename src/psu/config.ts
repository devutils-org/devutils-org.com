// The power supply anatomy page's words: titles, families, the map from the socket to the transistor,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'box', color: '#f2c46d', name: ['The box and its connections', 'Le boîtier et ses branchements'], line: ['Where the mains comes in, where the 12 V goes out.', 'Par où entre le secteur, par où sort le 12 V.'] },
  { id: 'primary', color: '#ff8fab', name: ['The mains side', 'Le côté secteur'], line: ['From the 230 V wave to a tank at 400 V.', 'De l’onde à 230 V à un réservoir à 400 V.'] },
  { id: 'isolation', color: '#d0a8ff', name: ['Across the insulation', 'À travers l’isolation'], line: ['How energy and orders cross without a wire.', 'Comment l’énergie et les ordres passent sans fil.'] },
  { id: 'output', color: '#5fe0b5', name: ['The low-voltage side', 'Le côté basse tension'], line: ['12 V, 5 V, 3.3 V, and what watches over them.', 'Le 12 V, le 5 V, le 3,3 V, et ce qui les surveille.'] },
  { id: 'control', color: '#82e9ff', name: ['Regulation', 'La régulation'], line: ['Keeping 12 V whatever happens at either end.', 'Garder 12 V quoi qu’il arrive aux deux bouts.'] },
  { id: 'transistor', color: '#a9abff', name: ['The power transistor', 'Le transistor de puissance'], line: ['A chip crossed from top to bottom by the current.', 'Une puce traversée de haut en bas par le courant.'] },
  { id: 'energy', color: '#c9d1e8', name: ['Energy, heat and danger', 'Énergie, chaleur et danger'], line: ['What is delivered, what is lost, what stays behind.', 'Ce qui est livré, ce qui est perdu, ce qui reste.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['In the box', 'Dans le boîtier'], note: ['What you would see with the lid removed.', 'Ce qu’on verrait capot retiré.'], parts: [['psu-box', 'ATX'], ['ac-inlet', 'C14'], ['fan', '≈ 135 mm'], ['heatsink', ''], ['modular-board', ''], ['atx-cables', '24 · EPS'], ['connector-12v2x6', '600 W'], ['power-rating', '850 W'], ['efficiency', '80 PLUS'], ['residual-charge', '400 V']], wide: true },
  { zone: ['On the mains side', 'Côté secteur'], note: ['Parts linked to the socket, up to 400 V.', 'Des pièces reliées à la prise, jusqu’à 400 V.'], parts: [['mains-wave', '230 V · 50 Hz'], ['input-protection', ''], ['emi-filter', 'EMI'], ['bridge-rectifier', ''], ['power-factor', 'PFC'], ['pfc-inductor', ''], ['pfc-switch', 'MOSFET'], ['boost-diode', 'SiC'], ['bulk-capacitor', '560 µF · 420 V'], ['hold-up', '12 ms']], wide: true },
  { zone: ['On the border', 'Sur la frontière'], note: ['What may straddle the bare strip.', 'Ce qui a le droit d’enjamber la bande nue.'], parts: [['half-bridge', ''], ['resonant-tank', 'LLC'], ['transformer', '16 : 1'], ['ferrite-core', 'MnZn'], ['windings', 'Litz'], ['isolation-barrier', '≈ 6–8 mm'], ['optocoupler', '']] },
  { zone: ['On the 12 V side', 'Côté 12 V'], note: ['What your hand can touch.', 'Ce que la main peut toucher.'], parts: [['sync-rectifier', ''], ['output-capacitors', ''], ['dc-dc', '5 V · 3.3 V'], ['standby-converter', '5VSB'], ['supervisor', ''], ['power-good', 'PS_ON# · PWR_OK']] },
  { zone: ['In the regulation loop', 'Dans la boucle de régulation'], note: ['A measurement, an order, a correction.', 'Une mesure, un ordre, une correction.'], parts: [['load-step', '+25 A'], ['feedback-loop', ''], ['llc-controller', '≈ 100 kHz'], ['gate-driver', '']] },
  { zone: ['Inside one transistor', 'Dans un seul transistor'], note: ['Forty microns of silicon.', 'Quarante microns de silicium.'], parts: [['power-mosfet', '600 V'], ['gate', ''], ['channel', ''], ['superjunction', 'N · P'], ['blocking-voltage', '10 V/µm'], ['zero-voltage-switching', 'ZVS'], ['sic-gan', 'SiC · GaN']] },
]

export const psuConfig: DocConfig = { page: 'hardware/psu', prefix: 'psu', families: FAMILIES, zones: ZONES, words: (lang) => psuWords(lang) }

export function psuWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a power supply, from the socket to the transistor.', 'Anatomie d’une alimentation, de la prise au transistor.'),
    lede: t('What a PC power supply does, level by level: the opened box, the mains side with its 400 V tank, the border that no wire crosses, the 12 V side, and the inside of one power transistor. Followed through one mains cycle, with a drawing at each level.', 'Ce que fait une alimentation de PC, niveau par niveau : le boîtier ouvert, le côté secteur et son réservoir à 400 V, la frontière qu’aucun fil ne franchit, le côté 12 V, et l’intérieur d’un transistor de puissance. Suivi à travers une période du secteur, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a power supply really works inside.', 'Écrit par Claude pour voir comment une alimentation fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one mains cycle', 'étapes d’une période du secteur') },
    journeyTitle: t('One mains cycle, from the socket to a steady 12 V', 'Une période du secteur, de la prise au 12 V stable'),
    mapTitle: t('Map of a power supply', 'Plan d’une alimentation'),
    mapIntro: t('The power supply at each zoom level. Each name leads to its card; the small label is a common name, a size or a value.', 'L’alimentation à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une valeur.'),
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
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a power supply designer. It is a guide for finding your way, not a reference, and in no way a repair manual: an opened power supply can kill, even unplugged. The numbers are rough orders of magnitude, and they differ between makers and from one model to the next.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur d’alimentations. C’est un guide pour s’orienter, pas une référence, et en aucun cas un manuel de réparation : une alimentation ouverte peut tuer, même débranchée. Les chiffres sont des ordres de grandeur, et ils varient entre fabricants et d’un modèle à l’autre.'),
    why: t('The motherboard page starts with a 12 V that is already there. The maker of this site wanted to see where it comes from, and why a sealed box is needed between the wall socket and a graphics card.', 'La page de la carte mère commence avec un 12 V déjà là. L’auteur de ce site voulait voir d’où il vient, et pourquoi il faut une boîte fermée entre la prise murale et une carte graphique.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one mains cycle, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’une période du secteur, pour que fiches, étapes et dessins se répondent.'),
      t('The same agent wrote the cards, family by family, and drew one isometric figure per zoom level with the anatomy skill (MIT). The timing and voltage limits were read in Intel’s ATX design guide, and the parts cited in published reviews of two 850 W models.', 'Le même agent a écrit les fiches, famille par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT). Les délais et limites de tension ont été lus dans le guide de conception ATX d’Intel, et les pièces citées dans des tests publiés de deux modèles de 850 W.'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the ATX design guide or the datasheet of the part before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans le guide de conception ATX ou la fiche technique de la pièce avant de t’y fier.'),
  }
}
