// The sound card anatomy page's words: titles, families and the small labels of its cards,
// for one note followed from the computer's memory to the air in front of an ear.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'note', color: '#f2c46d', name: ['The note in numbers', 'La note en nombres'], line: ['A wave written down as a list of heights.', 'Une onde notée comme une liste de hauteurs.'] },
  { id: 'computer', color: '#82e9ff', name: ['Inside the computer', 'Dans l’ordinateur'], line: ['A loop that is filled, a cable that empties it.', 'Une boucle qu’on remplit, un câble qui la vide.'] },
  { id: 'box', color: '#c9d1e8', name: ['The box and its clock', 'Le boîtier et son horloge'], line: ['The metal case, the power, the beat.', 'La coque, le courant, le rythme.'] },
  { id: 'chip', color: '#a9abff', name: ['The converter', 'Le convertisseur'], line: ['Where a number becomes a current.', 'Là où un nombre devient un courant.'] },
  { id: 'analog', color: '#5fe0b5', name: ['The analogue side', 'Le côté analogique'], line: ['Smooth, turn down, strengthen, send out.', 'Lisser, baisser, renforcer, faire sortir.'] },
  { id: 'driver', color: '#ff8fab', name: ['The headphones and the air', 'Le casque et l’air'], line: ['A coil, a film, a little pressure.', 'Une bobine, un film, un peu de pression.'] },
  { id: 'around', color: '#d0a8ff', name: ['Around the sound card', 'Autour de la carte son'], line: ['Loudspeakers, recording, built-in and wireless sound.', 'Enceintes, enregistrement, son intégré ou sans fil.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  sample: '20.8 µs', 'sampling-rate': '48 kHz', 'bit-depth': '24 bits', 'audio-file': 'WAV · FLAC · MP3', 'ring-buffer': '4 × 256', 'usb-packet': '125 µs',
  'clock-feedback': '6.0003', 'latency-budget': '≈ 24 ms', 'usb-dac': 'USB', 'clock-crystals': '24.576 MHz', jitter: 'ps', 'i2s-link': 'I2S',
  'power-rails': '± 4.5 V', 'smoothing-capacitors': 'µF · nF', 'dac-chip': 'DAC', 'digital-filter': '× 8', 'delta-sigma': 'ΔΣ', 'noise-shaping': '> 20 kHz',
  'switched-elements': '× 31', 'analog-filter': '≈ 100 kHz', 'noise-floor': '≈ 2 µV', 'volume-pot': '−35 dB', 'headphone-amp': '× 1',
  'output-impedance': '< 1 Ω', 'headphone-jack': '6.35 mm', 'line-out': '2 V', 'headphone-cup': '32 Ω', 'driver-magnet': 'NdFeB', 'voice-coil': '≈ 2 mN',
  diaphragm: '≈ 0.1 µm', 'air-wave': '0.28 Pa', 'sound-level': '80 dB', loudspeaker: '4 · 8 Ω', microphone: 'mV', adc: 'ADC', 'bluetooth-audio': 'SBC · AAC',
}

export const audioConfig: DocConfig = { page: 'hardware/audio', prefix: 'audio', families: FAMILIES, labels: LABELS, words: (lang) => audioWords(lang) }

export function audioWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a sound card, from the file to the air.', 'Anatomie d’une carte son, du fichier à l’air.'),
    lede: t('What a sound card does, level by level: a small USB box with its lid off, the loop of samples in the computer, the inside of the converter chip, the circuit that leads to the headphone socket, then a headphone driver cut in half. Followed through one note, an A at 440 vibrations a second, with a drawing at each level.', 'Ce que fait une carte son, niveau par niveau : un petit boîtier USB sans son capot, la boucle d’échantillons dans l’ordinateur, l’intérieur de la puce de conversion, le circuit qui mène à la prise casque, puis un écouteur coupé en deux. Suivi à travers une seule note, un la à 440 vibrations par seconde, avec un dessin à chaque niveau.'),
    journeyTitle: t('One note, from memory to the ear', 'Une note, de la mémoire à l’oreille'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the note, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la note, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this note', 'Pour cette note'),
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
