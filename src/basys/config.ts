// The Basys 3 page's words: titles, families, and the small labels beside the parts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'power', color: '#ffb86b', name: ['Power', 'Alimentation'], line: ['5 volts come in, three lower voltages come out.', '5 volts entrent, trois tensions plus basses sortent.'] },
  { id: 'link', color: '#82e9ff', name: ['Loading the circuit', 'Charger le circuit'], line: ['How the file reaches the chip, and what keeps it when the board is off.', 'Comment le fichier arrive dans la puce, et ce qui le garde quand la carte est éteinte.'] },
  { id: 'touch', color: '#5fe0b5', name: ['What one touches', 'Ce qu’on touche'], line: ['Switches, buttons, lights and connectors.', 'Switchs, boutons, lumières et connecteurs.'] },
  { id: 'clock', color: '#f2c46d', name: ['The beat', 'Le battement'], line: ['A hundred million beats a second, and the wires that carry them.', 'Cent millions de battements par seconde, et les fils qui les portent.'] },
  { id: 'fabric', color: '#d0a8ff', name: ['Inside the chip', 'Dans la puce'], line: ['Tables, memory cells and wires, waiting to be set.', 'Des tables, des cases mémoire et des fils, qui attendent d’être réglés.'] },
  { id: 'edge', color: '#ff8fab', name: ['The pins', 'Les broches'], line: ['Where the 1.0 V logic meets the 3.3 V world.', 'Là où la logique en 1,0 V rencontre le monde en 3,3 V.'] },
]

export const LABELS: Record<string, string> = {
  'power-input': 'J4 · JP2', regulators: '3 × V', 'usb-bridge': 'FT2232HQ', bitstream: '.bit', 'mode-jumper': 'JP1', 'spi-flash': '32 Mbit', 'prog-done': 'LD19',
  switches: '× 16', buttons: '× 5', leds: 'LD0', 'seven-segment': 'AN0–AN3', 'big-sockets': 'J1 · J2', pmod: 'JA–JC',
  oscillator: '100 MHz', 'clock-buffer': 'BUFG', mmcm: '× 5', 'fpga-chip': 'XC7A35T', 'config-memory': 'SRAM',
  slice: '× 5200', lut6: '6 → 1', 'flip-flops': '8 / slice', 'carry-chain': 'CARRY4', 'block-ram': '× 50', dsp: '× 90', 'io-bank': 'VCCO', 'io-buffer': 'OBUF',
}

export const basysConfig: DocConfig = { page: 'boards/basys-3', prefix: 'basys', families: FAMILIES, labels: LABELS, words: (lang) => basysWords(lang) }

export function basysWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Basys 3: anatomy and roadmap', 'Basys 3 : anatomie et roadmap'),
    lede: t(
      'A board built around an FPGA, a chip whose circuit one draws oneself. It runs no program: it is sent a configuration, called a bitstream, that wires its insides. Here is the board part by part, then the chip down to the light of one LED, then a path of thirteen steps that starts from nothing and ends with circuits of one’s own in Verilog, built from the command line.',
      'Une carte construite autour d’un FPGA, une puce dont on dessine soi-même le circuit. Elle n’exécute pas de programme : on lui envoie une configuration, appelée bitstream, qui branche ses entrailles. Voici la carte pièce par pièce, puis la puce jusqu’à la lumière d’une LED, puis un parcours de treize étapes qui part de zéro et mène à ses propres circuits en Verilog, fabriqués en ligne de commande.'),
    journeyTitle: t('Anatomy of the Basys 3, from the USB cable to the LED', 'Anatomie de la Basys 3, du câble USB à la LED'),
    focus: t('For this LED', 'Pour cette LED'),
  }
}
