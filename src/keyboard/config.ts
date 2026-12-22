// The keyboard anatomy page's words: titles, families, the map from the keycap to the screen,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'keys', color: '#f2c46d', name: ['Keys and body', 'Les touches et le corps'], line: ['What the finger touches, and what holds it all.', 'Ce que le doigt touche, et ce qui tient l’ensemble.'] },
  { id: 'switch', color: '#ff8fab', name: ['The switch and its contact', 'L’interrupteur et son contact'], line: ['A spring, a stem, two pieces of metal.', 'Un ressort, un piston, deux pièces de métal.'] },
  { id: 'circuit', color: '#5fe0b5', name: ['The circuit', 'Le circuit'], line: ['85 keys read over 22 wires.', '85 touches lues avec 22 fils.'] },
  { id: 'firmware', color: '#82e9ff', name: ['The program in the keyboard', 'Le programme du clavier'], line: ['From a closed contact to eight bytes.', 'D’un contact fermé à huit octets.'] },
  { id: 'usb', color: '#a9abff', name: ['The USB link', 'Le lien USB'], line: ['The computer asks, the keyboard answers.', 'L’ordinateur demande, le clavier répond.'] },
  { id: 'system', color: '#d0a8ff', name: ['Inside the computer', 'Dans l’ordinateur'], line: ['Where the position becomes a letter.', 'Là où la position devient une lettre.'] },
  { id: 'variants', color: '#c9d1e8', name: ['Other keyboards', 'Les autres claviers'], line: ['Rubber domes, scissors, magnets.', 'Dômes, ciseaux, aimants.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['The keyboard', 'Le clavier'], note: ['Caps, a plate, a circuit board, a case.', 'Des capuchons, une plaque, un circuit, un boîtier.'], parts: [['keycap', '1u = 19.05 mm'], ['key-legend', 'A'], ['physical-layout', 'ISO'], ['stabiliser', ''], ['mounting-plate', '1.5 mm'], ['circuit-board', 'PCB'], ['keyboard-case', '']], wide: true },
  { zone: ['Inside a switch', 'Dans un interrupteur'], note: ['Four millimetres of travel.', 'Quatre millimètres de course.'], parts: [['key-switch', 'MX'], ['stem', '+'], ['spring', '45 cN'], ['contact-leaves', ''], ['switch-types', ''], ['key-travel', '2 / 4 mm'], ['hot-swap-socket', '']] },
  { zone: ['Where the metals touch', 'Là où les métaux se touchent'], note: ['A few micrometres of gold.', 'Quelques micromètres d’or.'], parts: [['gold-crosspoint', 'Au'], ['contact-bounce', '≈ 1 ms'], ['contact-wear', '']] },
  { zone: ['The grid and the chip', 'La grille et la puce'], note: ['Rows, columns, and a program that never stops.', 'Des lignes, des colonnes, et un programme sans fin.'], parts: [['key-matrix', '6 × 16'], ['diode', '1N4148'], ['ghosting', ''], ['pull-up', '≈ 50 kΩ'], ['voltage-regulator', '3.3 V'], ['microcontroller', 'MCU'], ['keyboard-firmware', 'QMK · ZMK'], ['matrix-scan', '≈ 2 kHz'], ['debounce', '5 ms'], ['hid-usage', '0x14'], ['hid-report', '8'], ['rollover', 'NKRO']], wide: true },
  { zone: ['On the cable', 'Sur le câble'], note: ['A question every millisecond.', 'Une question par milliseconde.'], parts: [['usb-cable', ''], ['differential-pair', 'D+ · D−'], ['usb-packet', 'IN · DATA · ACK'], ['usb-polling', '1 kHz'], ['usb-descriptors', '']] },
  { zone: ['In the computer', 'Dans l’ordinateur'], note: ['From eight bytes to a letter on screen.', 'De huit octets à une lettre à l’écran.'], parts: [['host-controller', 'xHCI'], ['hid-driver', ''], ['os-keymap', 'AZERTY'], ['focused-app', ''], ['key-repeat', ''], ['latency-budget', '≈ 57 ms']] },
  { zone: ['Built another way', 'Construits autrement'], note: ['The same report, from other mechanisms.', 'Le même rapport, par d’autres mécanismes.'], parts: [['membrane-keyboard', ''], ['scissor-switch', ''], ['hall-effect', '']] },
]

export const keyboardConfig: DocConfig = { page: 'hardware/keyboard', prefix: 'keyboard', families: FAMILIES, zones: ZONES, words: (lang) => keyboardWords(lang) }

export function keyboardWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a keyboard, from the finger to the character.', 'Anatomie d’un clavier, du doigt au caractère.'),
    lede: t('What happens in a mechanical keyboard, level by level: the caps and the plate, a switch and its spring, two gold edges that touch, the circuit and its chip, then the cable and the computer. Followed through one press on one key, with a drawing at each level.', 'Ce qui se passe dans un clavier mécanique, niveau par niveau : les capuchons et la plaque, un interrupteur et son ressort, deux arêtes dorées qui se touchent, le circuit et sa puce, puis le câble et l’ordinateur. Suivi à travers un seul appui sur une touche, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a keyboard really works inside.', 'Écrit par Claude pour voir comment un clavier fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one key press', 'étapes d’un appui') },
    journeyTitle: t('One key press, from the finger to the character', 'Un appui, du doigt au caractère'),
    mapTitle: t('Map of a keyboard', 'Plan d’un clavier'),
    mapIntro: t('The keyboard at each zoom level, then the computer it talks to. Each name leads to its card; the small label is a common name, a size or a value.', 'Le clavier à chaque niveau de zoom, puis l’ordinateur auquel il parle. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une valeur.'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the key press, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans l’appui, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this key press', 'Pour cet appui'),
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
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a keyboard designer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between switches, between keyboard programs and from one computer to the next.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un concepteur de claviers. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient selon l’interrupteur, le programme du clavier et l’ordinateur.'),
    why: t('A keyboard looks like the simplest part of a computer. The maker of this site wanted to see everything that happens between a finger going down and a letter appearing, and why the letter is chosen so late.', 'Le clavier semble être la pièce la plus simple d’un ordinateur. L’auteur de ce site voulait voir tout ce qui se passe entre un doigt qui descend et une lettre qui apparaît, et pourquoi cette lettre est choisie si tard.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one key press, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’un appui, pour que fiches, étapes et dessins se répondent.'),
      t('It then wrote the cards, family by family, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Il a ensuite écrit les fiches, famille par famille, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Key numbers, report format and polling rates were compared with public sources, but the rest was not reviewed line by line by a person: check a figure in the switch datasheet or the USB specifications before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les numéros de touches, le format du rapport et les rythmes USB ont été comparés à des sources publiques, mais le reste n’a pas été relu ligne à ligne par une personne : vérifie un chiffre dans la fiche technique de l’interrupteur ou les normes USB avant de t’y fier.'),
  }
}
