// The NUCLEO-F401RE page's words: titles, families, and the small labels beside the parts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'probe', color: '#82e9ff', name: ['The probe half', 'La moitié sonde'], line: ['The strip at the top: it programs the chip and talks to the computer.', 'La bande du haut : elle programme la puce et parle à l’ordinateur.'] },
  { id: 'power', color: '#f2c46d', name: ['Power', 'L’alimentation'], line: ['Where the 5 V comes in, and how it becomes 3.3 V.', 'Par où entre le 5 V, et comment il devient 3,3 V.'] },
  { id: 'board', color: '#c9d1e8', name: ['On the board', 'Sur la carte'], line: ['The chip, the lights, the buttons and the connectors.', 'La puce, les lumières, les boutons et les connecteurs.'] },
  { id: 'core', color: '#d0a8ff', name: ['Core and memories', 'Cœur et mémoires'], line: ['What reads the program, and where the program lives.', 'Ce qui lit le programme, et où le programme habite.'] },
  { id: 'clock', color: '#ff8fab', name: ['Clocks', 'Horloges'], line: ['Where the beat comes from, and who receives it.', 'D’où vient le battement, et qui le reçoit.'] },
  { id: 'io', color: '#5fe0b5', name: ['Pins and peripherals', 'Broches et périphériques'], line: ['The blocks that touch the outside world, and their limits.', 'Les blocs qui touchent le monde extérieur, et leurs limites.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'usb-connector': 'CN1', 'st-link': 'U2', 'cn2-jumpers': 'CN2', 'virtual-com-port': 'PA2 · PA3',
  'power-jumpers': 'JP1 · 5 · 6', regulators: 'U3 · U4',
  'stm32-package': 'U5', 'user-led': 'PA5', 'user-button': 'PC13', 'reset-button': 'NRST', 'status-leds': 'LD1 · LD3', headers: 'D13 = PA5',
  'cortex-m4': 'Thumb', flash: '0x08000000', sram: '0x20000000', 'vector-table': '2 × 32 bits', 'bus-matrix': 'AHB · APB', nvic: 'NVIC',
  hsi: '16 MHz', 'mco-hse': '8 MHz', rcc: '≤ 84 MHz',
  'gpio-port': '0x40020000', 'pin-driver': 'P-MOS · N-MOS', 'pin-limits': '≤ 25 mA', timers: 'TIM2…5', exti: 'EXTI13', usart2: 'TX · RX', adc1: '0…4095',
}

export const nucleoConfig: DocConfig = { page: 'boards/nucleo-f401re', prefix: 'nucleo', families: FAMILIES, labels: LABELS, words: (lang) => nucleoWords(lang) }

export function nucleoWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('NUCLEO-F401RE: the board, and how to program it from nothing.', 'NUCLEO-F401RE : la carte, et comment la programmer en partant de rien.'),
    lede: t('A board by ST with two chips: one to be programmed, an STM32F401RE with an Arm Cortex-M4 core, and one that programs it. First the board drawn part by part, then the path of a program down to a single LED, then a roadmap in thirteen steps, with no prior knowledge and no library.', 'Une carte de ST avec deux puces : une que l’on programme, un STM32F401RE à cœur Arm Cortex-M4, et une qui la programme. D’abord la carte dessinée pièce par pièce, puis le trajet d’un programme jusqu’à une seule LED, puis une roadmap en treize étapes, sans connaissance préalable et sans bibliothèque.'),
    journeyTitle: t('Anatomy of a NUCLEO-F401RE, from the USB socket to the LED', 'Anatomie d’une NUCLEO-F401RE, de la prise USB à la LED'),
    focus: t('For this LED', 'Pour cette LED'),
  }
}
