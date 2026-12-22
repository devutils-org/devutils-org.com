// The Wi-Fi chip anatomy page's words: titles, families, the map from the antenna to the memory,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'air', color: '#82e9ff', name: ['The air and the antenna', 'L’air et l’antenne'], line: ['The wave, its channel, and the two pieces of metal that catch it.', 'L’onde, son canal, et les deux pièces de métal qui la captent.'] },
  { id: 'card', color: '#f2c46d', name: ['The card', 'La carte'], line: ['What you see when you open the laptop and lift the lid.', 'Ce qu’on voit en ouvrant le portable et en levant le capot.'] },
  { id: 'front', color: '#ff8fab', name: ['The front end', 'L’étage d’entrée'], line: ['Filter, switch and amplify, right next to the antenna.', 'Filtrer, aiguiller et amplifier, au plus près de l’antenne.'] },
  { id: 'radio', color: '#d0a8ff', name: ['The radio', 'La radio'], line: ['From a 6 GHz wave to a stream of numbers, and back.', 'D’une onde à 6 GHz à une suite de nombres, et retour.'] },
  { id: 'baseband', color: '#a9abff', name: ['From numbers to bits', 'Des nombres aux bits'], line: ['The arithmetic that undoes what the room did to the signal.', 'Le calcul qui défait ce que la pièce a fait au signal.'] },
  { id: 'mac', color: '#5fe0b5', name: ['Frames and turn-taking', 'Les trames et le tour de parole'], line: ['Cut, check, decrypt, sort, and reply on time.', 'Découper, vérifier, déchiffrer, ranger, et répondre à l’heure.'] },
  { id: 'host', color: '#c9d1e8', name: ['On the laptop’s side', 'Du côté du portable'], line: ['The memory, the interrupt and the driver.', 'La mémoire, l’interruption et le pilote.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['Around the screen', 'Autour de l’écran'], note: ['The wave, the two antennas and their cables.', 'L’onde, les deux antennes et leurs câbles.'], parts: [['radio-wave', '6.185 GHz'], ['wifi-channel', '160 MHz'], ['antenna', 'λ/4 ≈ 12 mm'], ['mimo', '2×2'], ['coax', '50 Ω']] },
  { zone: ['On the card', 'Sur la carte'], note: ['22 × 30 mm under a metal lid.', '22 × 30 mm sous un capot de métal.'], parts: [['wifi-card', 'M.2 2230'], ['m2-slot', 'M.2'], ['antenna-connector', 'MHF4'], ['shield', ''], ['band-filter', ''], ['crystal', '40 MHz'], ['card-power', '3.3 V'], ['wifi-soc', 'SoC'], ['wifi-firmware', '']], wide: true },
  { zone: ['In the radio', 'Dans la radio'], note: ['Two chips, spirals of metal and a local wave.', 'Deux puces, des spirales de métal et une onde locale.'], parts: [['front-end', 'FEM'], ['lna', 'LNA'], ['mixer', ''], ['iq', 'I · Q'], ['synthesizer', 'PLL'], ['channel-filter', ''], ['gain-control', 'AGC'], ['adc', 'ADC'], ['transmit-chain', 'DAC'], ['power-amplifier', 'PA']], wide: true },
  { zone: ['In the calculation', 'Dans le calcul'], note: ['2,048 notes, a grid of points, and the errors put right.', '2 048 notes, une grille de points, et les erreurs réparées.'], parts: [['preamble', ''], ['ofdm', 'OFDM'], ['guard-interval', ''], ['fft', 'FFT'], ['channel-estimation', ''], ['equalizer', ''], ['constellation', '1024-QAM'], ['ldpc', 'LDPC'], ['modulation-rate', 'MCS 11']], wide: true },
  { zone: ['Among the frames', 'Parmi les trames'], note: ['64 frames, a key, a missing one.', '64 trames, une clé, une absente.'], parts: [['mac-block', 'MAC'], ['wifi-frame', '802.11'], ['aggregation', 'A-MPDU'], ['decryption', 'AES'], ['reorder-buffer', ''], ['block-ack', '32 B'], ['medium-access', 'CSMA/CA']] },
  { zone: ['In the laptop’s memory', 'Dans la mémoire du portable'], note: ['The same mechanism as a wired card.', 'Le même mécanisme qu’une carte à câble.'], parts: [['dma-engine', 'DMA'], ['rx-ring', ''], ['interrupt', 'MSI-X'], ['driver', 'iwlwifi']] },
]

export const wifiConfig: DocConfig = { page: 'hardware/wifi', prefix: 'wifi', families: FAMILIES, zones: ZONES, words: (lang) => wifiWords(lang) }

export function wifiWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a Wi-Fi chip, from the antenna to the memory.', 'Anatomie d’une puce Wi-Fi, de l’antenne à la mémoire.'),
    lede: t('What a Wi-Fi card does, level by level: the two antennas around the screen, the card under its metal lid, the radio, the arithmetic that turns a wave into bits, then the way into memory and the reply. Followed through one frame received by a laptop, with a drawing at each level.', 'Ce que fait une carte Wi-Fi, niveau par niveau : les deux antennes autour de l’écran, la carte sous son capot, la radio, le calcul qui change une onde en bits, puis l’entrée en mémoire et la réponse. Suivi à travers une trame reçue par un portable, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a Wi-Fi chip really works inside.', 'Écrit par Claude pour voir comment une puce Wi-Fi fonctionne vraiment à l’intérieur.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps for one frame', 'étapes pour une trame') },
    journeyTitle: t('One frame, from the antenna to the memory', 'Une trame, de l’antenne à la mémoire'),
    mapTitle: t('Map of a Wi-Fi card', 'Plan d’une carte Wi-Fi'),
    mapIntro: t('The card at each zoom level. Each name leads to its card; the small label is a common name, a size or a standard.', 'La carte à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une norme.'),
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
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a radio engineer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between chips, between Wi-Fi generations and from one room to the next.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un ingénieur radio. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient entre puces, entre générations de Wi-Fi et d’une pièce à l’autre.'),
    why: t('The network card page followed a packet along a fibre. The maker of this site wanted to see the other case, the one with no cable: how a wave millions of times weaker than when it left becomes an intact file.', 'La page sur la carte réseau suivait un paquet dans une fibre. L’auteur de ce site voulait voir l’autre cas, celui sans câble : comment une onde, des millions de fois plus faible qu’au départ, redevient un fichier intact.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one received frame, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’une trame reçue, pour que fiches, étapes et dessins se répondent.'),
      t('It chose one channel, one width and one modulation, did all the arithmetic with them, wrote the cards, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Il a choisi un canal, une largeur et une modulation, fait tous les calculs avec, écrit les fiches, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are about structure, not facts. Numbers were not reviewed line by line by a person: check a figure in the IEEE 802.11 standard or the card’s data sheet before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne : vérifie un chiffre dans la norme IEEE 802.11 ou la fiche technique de la carte avant de t’y fier.'),
  }
}
