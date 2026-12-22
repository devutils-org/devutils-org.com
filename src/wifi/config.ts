// The Wi-Fi chip anatomy page's words: titles, families, the map from the antenna to the memory,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'air', color: '#82e9ff', name: ['The air and the antenna', 'L’air et l’antenne'], line: ['The wave, its channel, and the two pieces of metal that catch it.', 'L’onde, son canal, et les deux pièces de métal qui la captent.'] },
  { id: 'card', color: '#f2c46d', name: ['The card', 'La carte'], line: ['What you see when you open the laptop and lift the lid.', 'Ce qu’on voit en ouvrant le portable et en levant le capot.'] },
  { id: 'front', color: '#ff8fab', name: ['The front end', 'L’étage d’entrée'], line: ['Filter, switch and amplify, right next to the antenna.', 'Filtrer, aiguiller et amplifier, au plus près de l’antenne.'] },
  { id: 'radio', color: '#d0a8ff', name: ['The radio', 'La radio'], line: ['From a 6 GHz wave to a stream of numbers, and back.', 'D’une onde à 6 GHz à une suite de nombres, et retour.'] },
  { id: 'baseband', color: '#a9abff', name: ['From numbers to bits', 'Des nombres aux bits'], line: ['The arithmetic that undoes what the room did to the signal.', 'Le calcul qui défait ce que la pièce a fait au signal.'] },
  { id: 'mac', color: '#5fe0b5', name: ['Frames and turn-taking', 'Les trames et le tour de parole'], line: ['Cut, check, decrypt, sort, and reply on time.', 'Découper, vérifier, déchiffrer, ranger, et répondre à l’heure.'] },
  { id: 'host', color: '#c9d1e8', name: ['On the laptop’s side', 'Du côté du portable'], line: ['The memory, the interrupt and the driver.', 'La mémoire, l’interruption et le pilote.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'radio-wave': '6.185 GHz', 'wifi-channel': '160 MHz', antenna: 'λ/4 ≈ 12 mm', mimo: '2×2', coax: '50 Ω', 'wifi-card': 'M.2 2230',
  'm2-slot': 'M.2', 'antenna-connector': 'MHF4', crystal: '40 MHz', 'card-power': '3.3 V', 'wifi-soc': 'SoC', 'front-end': 'FEM',
  lna: 'LNA', iq: 'I · Q', synthesizer: 'PLL', 'gain-control': 'AGC', adc: 'ADC', 'transmit-chain': 'DAC',
  'power-amplifier': 'PA', ofdm: 'OFDM', fft: 'FFT', constellation: '1024-QAM', ldpc: 'LDPC', 'modulation-rate': 'MCS 11',
  'mac-block': 'MAC', 'wifi-frame': '802.11', aggregation: 'A-MPDU', decryption: 'AES', 'block-ack': '32 B', 'medium-access': 'CSMA/CA',
  'dma-engine': 'DMA', interrupt: 'MSI-X', driver: 'iwlwifi',
}

export const wifiConfig: DocConfig = { page: 'hardware/wifi', prefix: 'wifi', families: FAMILIES, labels: LABELS, words: (lang) => wifiWords(lang) }

export function wifiWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a Wi‑Fi chip, from the antenna to the memory.', 'Anatomie d’une puce Wi‑Fi, de l’antenne à la mémoire.'),
    lede: t('What a Wi-Fi card does, level by level: the two antennas around the screen, the card under its metal lid, the radio, the arithmetic that turns a wave into bits, then the way into memory and the reply. Followed through one frame received by a laptop, with a drawing at each level.', 'Ce que fait une carte Wi-Fi, niveau par niveau : les deux antennes autour de l’écran, la carte sous son capot, la radio, le calcul qui change une onde en bits, puis l’entrée en mémoire et la réponse. Suivi à travers une trame reçue par un portable, avec un dessin à chaque niveau.'),
    journeyTitle: t('One frame, from the antenna to the memory', 'Une trame, de l’antenne à la mémoire'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in receiving our frame, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la réception de notre trame, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this frame', 'Pour cette trame'),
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
