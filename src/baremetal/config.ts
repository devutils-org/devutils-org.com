// The bare-metal basics: the chapters of its cards and its titles; the cards and the
// blinking LED it follows are in data.*.json.

import type { Lang } from '../i18n.ts'
import type { DocConfig, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'electricity', color: '#f2c46d', name: ['Electricity', 'Électricité'], line: ['What goes through a wire, and how not to burn a pin.', 'Ce qui passe dans un fil, et comment ne pas griller une broche.'] },
  { id: 'numbers', color: '#82e9ff', name: ['Numbers', 'Nombres'], line: ['Zeros and ones, read and changed one by one.', 'Des zéros et des uns, lus et changés un par un.'] },
  { id: 'c', color: '#a9abff', name: ['C', 'Le C'], line: ['The part of C that a chip asks for.', 'La partie du C dont une puce a besoin.'] },
  { id: 'machine', color: '#d0a8ff', name: ['Inside the chip', 'Dans la puce'], line: ['A processor, memories, and registers that act on the world.', 'Un processeur, des mémoires, et des registres qui agissent sur le monde.'] },
  { id: 'toolchain', color: '#5fe0b5', name: ['From source to chip', 'Du source à la puce'], line: ['Every file between the C you write and the first instruction.', 'Chaque fichier entre le C qu’on écrit et la première instruction.'] },
  { id: 'time', color: '#ff8fab', name: ['Time and events', 'Le temps et les événements'], line: ['Counting ticks, waiting, being woken up.', 'Compter des battements, attendre, être réveillé.'] },
  { id: 'signals', color: '#ffb38a', name: ['Talking to the outside', 'Parler avec l’extérieur'], line: ['A byte on a wire, a voltage read, a light dimmed.', 'Un octet sur un fil, une tension lue, une lumière dosée.'] },
  { id: 'circuits', color: '#c5e478', name: ['Drawing a circuit', 'Dessiner un circuit'], line: ['For an FPGA: gates, flip-flops and the way to the pins.', 'Pour un FPGA : portes, bascules et chemin jusqu’aux broches.'] },
]

export const baremetalConfig: DocConfig = { page: 'bare-metal', prefix: 'bm', families: FAMILIES, words: (lang) => baremetalWords(lang) }

export function baremetalWords(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Bare metal, starting from zero.', 'Le bare-metal, en partant de zéro.'),
    lede: t('Programming a chip with nothing in between: no library, no operating system, no ready-made project. Here is what that takes, each notion from the beginning, with its exercises. The boards send you here when a step needs it.', 'Programmer une puce sans rien entre les deux : ni bibliothèque, ni système, ni projet tout prêt. Voici ce que cela demande, chaque notion depuis le début, avec ses exercices. Les cartes renvoient ici quand une étape en a besoin.'),
    journeyTitle: t('A blinking LED, from the idea to the light', 'Une LED qui clignote, de l’idée à la lumière'),
  }
}
