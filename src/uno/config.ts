// The Arduino Uno R3 page's words: titles, families, and the small labels beside the parts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'power', color: '#f2c46d', name: ['The power supply', 'L’alimentation'], line: ['Where the 5 volts come from, and what protects them.', 'D’où viennent les 5 volts, et ce qui les protège.'] },
  { id: 'link', color: '#82e9ff', name: ['From the computer to the chip', 'De l’ordinateur à la puce'], line: ['The path a program takes, and the one that receives it.', 'Le chemin que prend un programme, et celui qui le reçoit.'] },
  { id: 'board', color: '#c9d1e8', name: ['On the board', 'Sur la carte'], line: ['What can be seen, touched and plugged.', 'Ce que l’on voit, que l’on touche et que l’on branche.'] },
  { id: 'core', color: '#d0a8ff', name: ['The core and its memories', 'Le cœur et ses mémoires'], line: ['What reads the program, keeps it and executes it.', 'Ce qui lit le programme, le garde et l’exécute.'] },
  { id: 'periph', color: '#ff8fab', name: ['The helpers of the core', 'Les aides du cœur'], line: ['Blocks that count, talk and measure by themselves.', 'Des blocs qui comptent, parlent et mesurent tout seuls.'] },
  { id: 'pin', color: '#5fe0b5', name: ['The pin and the LED', 'La broche et la LED'], line: ['From a bit written in a register to a light.', 'D’un bit écrit dans un registre à une lumière.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'regulator-5v': 'U1', polyfuse: 'F1', 'power-switch': 'U5 · T1', 'regulator-3v3': 'U2',
  'usb-socket': 'X2', 'usb-bridge': 'U3', 'auto-reset': 'C5', bootloader: '0x7E00',
  headers: '0–13 · A0–A5', 'reset-button': 'RESET', resonator: '16 MHz', icsp: '2 × 3', atmega328p: 'ZU4',
  'avr-core': '8 bits', flash: '32 768', vectors: '26 × 4', sram: '2 048', eeprom: '1 024', 'data-bus': '+ 0x20', fuses: 'FF DE FD',
  clock: '62.5 ns', timers: '8 · 16 · 8', usart: 'PD0 · PD1', adc: '0–1023',
  'port-b': 'PB5', 'output-driver': '20 mA', 'led-buffer': 'U5B', 'led-l': '1 kΩ',
}

export const unoConfig: DocConfig = { page: 'boards/arduino-uno', prefix: 'uno', families: FAMILIES, labels: LABELS, words: (lang) => unoWords(lang) }

export function unoWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Arduino Uno R3: the board, and how to program it from nothing.', 'Arduino Uno R3 : la carte, et comment la programmer en partant de rien.'),
    lede: t('The board opened level by level: its parts and its power, the path of a program down to the memory of the chip, the inside of the ATmega328P, then the pin that lights the LED. After that, a roadmap in 12 steps to program it in bare metal, starting from nothing: no electronics, no binary, no C.', 'La carte ouverte niveau par niveau : ses pièces et son alimentation, le chemin d’un programme jusqu’à la mémoire de la puce, l’intérieur de l’ATmega328P, puis la broche qui allume la LED. Ensuite, une roadmap en 12 étapes pour la programmer en bare metal, en partant de rien : ni électronique, ni binaire, ni C.'),
    journeyTitle: t('Anatomy of an Arduino Uno R3, from the USB cable to the LED', 'Anatomie d’une Arduino Uno R3, du câble USB à la LED'),
    focus: t('For this LED', 'Pour cette LED'),
  }
}
