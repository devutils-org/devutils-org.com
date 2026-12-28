// The keyboard anatomy page's words: titles, families, the map from the keycap to the screen,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'keys', color: '#f2c46d', name: ['Keys and body', 'Les touches et le corps'], line: ['What the finger touches, and what holds it all.', 'Ce que le doigt touche, et ce qui tient l’ensemble.'] },
  { id: 'switch', color: '#ff8fab', name: ['The switch and its contact', 'L’interrupteur et son contact'], line: ['A spring, a stem, two pieces of metal.', 'Un ressort, un piston, deux pièces de métal.'] },
  { id: 'circuit', color: '#5fe0b5', name: ['The circuit', 'Le circuit'], line: ['85 keys read over 22 wires.', '85 touches lues avec 22 fils.'] },
  { id: 'firmware', color: '#82e9ff', name: ['The program in the keyboard', 'Le programme du clavier'], line: ['From a closed contact to eight bytes.', 'D’un contact fermé à huit octets.'] },
  { id: 'usb', color: '#a9abff', name: ['The USB link', 'Le lien USB'], line: ['The computer asks, the keyboard answers.', 'L’ordinateur demande, le clavier répond.'] },
  { id: 'system', color: '#d0a8ff', name: ['Inside the computer', 'Dans l’ordinateur'], line: ['Where the position becomes a letter.', 'Là où la position devient une lettre.'] },
  { id: 'variants', color: '#c9d1e8', name: ['Other keyboards', 'Les autres claviers'], line: ['Rubber domes, scissors, magnets.', 'Dômes, ciseaux, aimants.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  keycap: '1u = 19.05 mm', 'key-legend': 'A', 'physical-layout': 'ISO', 'mounting-plate': '1.5 mm', 'circuit-board': 'PCB', 'key-switch': 'MX',
  stem: '+', spring: '45 cN', 'key-travel': '2 / 4 mm', 'gold-crosspoint': 'Au', 'contact-bounce': '≈ 1 ms', 'key-matrix': '6 × 16',
  diode: '1N4148', 'pull-up': '≈ 50 kΩ', 'voltage-regulator': '3.3 V', microcontroller: 'MCU', 'keyboard-firmware': 'QMK · ZMK', 'matrix-scan': '≈ 2 kHz',
  debounce: '5 ms', 'hid-usage': '0x14', 'hid-report': '8', rollover: 'NKRO', 'differential-pair': 'D+ · D−', 'usb-packet': 'IN · DATA · ACK',
  'usb-polling': '1 kHz', 'host-controller': 'xHCI', 'os-keymap': 'AZERTY', 'latency-budget': '≈ 57 ms',
}

export const keyboardConfig: DocConfig = { page: 'hardware/keyboard', prefix: 'keyboard', families: FAMILIES, labels: LABELS, words: (lang) => keyboardWords(lang) }

export function keyboardWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a keyboard, from the finger to the character.', 'Anatomie d’un clavier, du doigt au caractère.'),
    lede: t('What happens in a mechanical keyboard, level by level: the caps and the plate, a switch and its spring, two gold edges that touch, the circuit and its chip, then the cable and the computer. Followed through one press on one key, with a drawing at each level.', 'Ce qui se passe dans un clavier mécanique, niveau par niveau : les capuchons et la plaque, un interrupteur et son ressort, deux arêtes dorées qui se touchent, le circuit et sa puce, puis le câble et l’ordinateur. Suivi à travers un seul appui sur une touche, avec un dessin à chaque niveau.'),
    journeyTitle: t('One key press, from the finger to the character', 'Un appui, du doigt au caractère'),
    focus: t('For this key press', 'Pour cet appui'),
  }
}
