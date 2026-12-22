// The camera anatomy page's words: titles, families and the small labels, from the lens to the finished picture.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'module', color: '#f2c46d', name: ['The module and its cousins', 'Le module et ses cousins'], line: ['The parts you could hold in tweezers, in a phone, a laptop or a large camera.', 'Les pièces qu’on tiendrait à la pince, dans un téléphone, un portable ou un grand appareil.'] },
  { id: 'light', color: '#82e9ff', name: ['The light and the optics', 'La lumière et l’optique'], line: ['How rays leave a cheek and meet again behind a lens.', 'Comment des rayons partent d’une joue et se retrouvent derrière un objectif.'] },
  { id: 'surface', color: '#ff8fab', name: ['The surface of the sensor', 'La surface du capteur'], line: ['Bumps, coloured tiles and rows, on a chip smaller than a fingernail.', 'Des bosses, des carreaux colorés et des lignes, sur une puce plus petite qu’un ongle.'] },
  { id: 'pixel', color: '#5fe0b5', name: ['Inside a pixel', 'Dans un pixel'], line: ['From one photon to one electron, then to a voltage.', 'D’un photon à un électron, puis à une tension.'] },
  { id: 'count', color: '#d0a8ff', name: ['Counting the light', 'Compter la lumière'], line: ['How many photons, how many are lost, and how sure we are.', 'Combien de photons, combien de perdus, et avec quelle certitude.'] },
  { id: 'readout', color: '#a9abff', name: ['From voltage to numbers', 'De la tension aux nombres'], line: ['Converters, a second chip underneath, and the way out.', 'Des convertisseurs, une seconde puce dessous, et la sortie.'] },
  { id: 'image', color: '#c9d1e8', name: ['The computed picture', 'L’image calculée'], line: ['What the phone adds, corrects, guesses and throws away.', 'Ce que le téléphone additionne, corrige, devine et jette.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'camera-module': '20 × 20 mm', 'lens-elements': '×7', 'voice-coil': 'VCM', stabilisation: 'OIS', 'infrared-filter': '< 700 nm', webcam: '1080p', 'large-sensor': '24 × 36',
  photon: '2 eV', 'focal-length': '6.8 mm', focus: '47 µm', aperture: 'f/1.8', diffraction: '2.7 µm', exposure: '1/100 s',
  'image-sensor': 'CMOS', microlens: '2.4 µm', 'colour-filters': 'R · G · B', 'quad-bayer': '2 × 2', 'phase-detection': 'PDAF', 'pixel-pitch': '1.2 µm', 'rolling-shutter': '3.3 µs',
  photodiode: 'PD', 'deep-trench': 'DTI', 'transfer-gate': 'TG', 'floating-diffusion': 'FD', 'source-follower': 'SF', 'double-sampling': 'CDS',
  'quantum-efficiency': '60 %', 'full-well': '8 000 e⁻', 'shot-noise': '√N', 'read-noise': '1.5 e⁻', 'photon-budget': '1 : 280 000',
  'column-adc': 'ADC', 'stacked-sensor': 'Cu–Cu', 'sensor-link': 'MIPI', 'raw-image': '12 bits',
  'image-processor': 'ISP', 'burst-merge': '×8', demosaicing: '1 → 3', 'white-balance': '×1.25', 'tone-curve': '0.5 → 188', compression: 'JPEG',
}

export const cameraConfig: DocConfig = { page: 'hardware/camera', prefix: 'camera', families: FAMILIES, labels: LABELS, words: (lang) => cameraWords(lang) }

export function cameraWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a camera, from the lens to the picture.', 'Anatomie d’une caméra, de l’objectif à l’image.'),
    lede: t('What a phone camera does, level by level: the module with its lenses and motor, the path of the light, the mosaic on the sensor, a pixel cut open, then the calculations that make a photo. Followed through the light of a single point on a cheek, counted photon by photon, with a drawing at each level.', 'Ce que fait la caméra d’un téléphone, niveau par niveau : le module avec ses lentilles et son moteur, le trajet de la lumière, la mosaïque du capteur, un pixel ouvert en deux, puis les calculs qui font une photo. Suivi à travers la lumière d’un seul point d’une joue, comptée photon par photon, avec un dessin à chaque niveau.'),
    journeyTitle: t('A few photons, from a cheek to a pixel', 'Quelques photons, d’une joue à un pixel'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the photo of our cheek, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la photo de notre joue, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this photo', 'Pour cette photo'),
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
