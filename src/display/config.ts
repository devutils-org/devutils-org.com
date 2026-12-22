// The display anatomy page's words: titles, families, the map from the monitor to the molecules,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'monitor', color: '#f2c46d', name: ['The monitor', 'Le moniteur'], line: ['What is on the desk, and what you find when you open it.', 'Ce qui est sur le bureau, et ce qu’on trouve en l’ouvrant.'] },
  { id: 'backlight', color: '#ff8fab', name: ['The light at the back', 'La lumière de derrière'], line: ['An LCD panel makes no light: it has to be produced, spread and straightened.', 'Une dalle LCD n’éclaire pas : il faut produire la lumière, l’étaler et la redresser.'] },
  { id: 'link', color: '#82e9ff', name: ['The link with the computer', 'La liaison avec l’ordinateur'], line: ['Four fast pairs for the image, one slow pair to agree on it.', 'Quatre paires rapides pour l’image, une paire lente pour se mettre d’accord.'] },
  { id: 'electronics', color: '#a9abff', name: ['The electronics', 'L’électronique'], line: ['The chips that receive the image, correct it and set the pace of the panel.', 'Les puces qui reçoivent l’image, la corrigent et donnent son rythme à la dalle.'] },
  { id: 'matrix', color: '#5fe0b5', name: ['Driving the panel', 'La commande de la dalle'], line: ['How a number becomes a voltage and finds the right crossing.', 'Comment un nombre devient une tension et trouve le bon croisement.'] },
  { id: 'pixel', color: '#d0a8ff', name: ['Inside a pixel', 'Dans un pixel'], line: ['Two sheets of glass, a few microns of liquid, and what is laid on them.', 'Deux verres, quelques microns de liquide, et ce qu’on pose dessus.'] },
  { id: 'ideas', color: '#c9d1e8', name: ['Light, speed and other panels', 'Lumière, vitesse et autres dalles'], line: ['What sets the brightness, the sharpness in motion and the colours.', 'Ce qui fixe la luminosité, la netteté en mouvement et les couleurs.'] },
]

// the same parts by zoom level: in each, its parts with a small label
export const ZONES: Zone[] = [
  { zone: ['On the desk', 'Sur le bureau'], note: ['The device, its board and its panel.', 'L’appareil, sa carte et sa dalle.'], parts: [['monitor', '27"'], ['main-board', ''], ['lcd-panel', '2560 × 1440'], ['dp-cable', 'DP']] },
  { zone: ['Behind the panel, the light', 'Derrière la dalle, la lumière'], note: ['From the LEDs to an even white surface.', 'Des LED à une surface blanche et unie.'], parts: [['led-bar', '450 nm'], ['light-guide', ''], ['optical-films', 'BEF'], ['reflective-polarizer', 'DBEF'], ['backlight-driver', '≈ 60 V'], ['local-dimming', 'mini-LED']] },
  { zone: ['On the board', 'Sur la carte'], note: ['The image arrives, is corrected and leaves again.', 'L’image arrive, est corrigée et repart.'], parts: [['main-link', '4 × 8.1'], ['aux-channel', 'AUX'], ['edid', '128'], ['scaler', ''], ['frame-memory', 'DRAM'], ['overdrive', 'OD'], ['timing-controller', 'TCON'], ['panel-bias', 'VGH · VGL']], wide: true },
  { zone: ['At the edge of the glass', 'Au bord du verre'], note: ['Rows opened one by one, columns written together.', 'Des lignes ouvertes une à une, des colonnes écrites ensemble.'], parts: [['chip-on-film', 'COF'], ['source-driver', '960'], ['gamma-reference', '2.2'], ['polarity-inversion', '±'], ['gate-driver', 'GOA'], ['gate-data-lines', '1440 · 7680'], ['scanning', ''], ['variable-refresh', 'VRR']], wide: true },
  { zone: ['In a pixel', 'Dans un pixel'], note: ['From the rear glass to the front one.', 'Du verre arrière au verre avant.'], parts: [['sub-pixel', 'R · G · B'], ['polarizer', ''], ['tft-glass', ''], ['liquid-crystal', '3 µm'], ['alignment-layer', 'PI'], ['colour-filter', ''], ['black-matrix', 'BM']] },
  { zone: ['In a sub-pixel', 'Dans un sous-pixel'], note: ['A switch, a reserve of charge, and light that turns.', 'Un interrupteur, une réserve de charge, et de la lumière qui tourne.'], parts: [['thin-film-transistor', 'TFT'], ['storage-capacitor', 'pF'], ['pixel-electrodes', 'ITO'], ['polarization', '2φ']] },
  { zone: ['What matters when choosing and understanding', 'Ce qui compte pour choisir et comprendre'], note: ['Properties of the whole, not parts.', 'Des propriétés de l’ensemble, pas des pièces.'], parts: [['light-budget', '≈ 5–10 %'], ['response-time', 'ms'], ['colour-gamut', 'sRGB · P3'], ['lcd-modes', 'TN · VA · IPS'], ['oled', '']], wide: true },
]

export const displayConfig: DocConfig = { page: 'hardware/display', prefix: 'display', families: FAMILIES, zones: ZONES, words: (lang) => displayWords(lang) }

export function displayWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a display, from the cable to the light.', 'Anatomie d’un écran, du câble à la lumière.'),
    lede: t('What is inside a computer monitor, level by level: the panel and its light, the board that receives the image, the wires at the edge of the glass, the layers of a pixel, and the molecules that turn to let light through. Followed through one pixel of one image, with a drawing at each level.', 'Ce qu’il y a dans un écran d’ordinateur, niveau par niveau : la dalle et sa lumière, la carte qui reçoit l’image, les fils au bord du verre, les couches d’un pixel, et les molécules qui tournent pour laisser passer la lumière. Suivi à travers un seul pixel d’une seule image, avec un dessin à chaque niveau.'),
    aiNote: t('Written by Claude, to see how a number becomes light.', 'Écrit par Claude pour voir comment un nombre devient de la lumière.'),
    figs: { cards: t('parts and ideas', 'pièces et idées'), families: t('families', 'familles'), steps: t('steps of one pixel', 'étapes d’un pixel') },
    journeyTitle: t('One pixel, from the cable to the light', 'Un pixel, du câble à la lumière'),
    mapTitle: t('Map of a display', 'Carte d’un écran'),
    mapIntro: t('The display at each zoom level. Each name leads to its card; the small label is a common name, a size or an abbreviation used in datasheets.', 'L’écran à chaque niveau de zoom. Chaque nom mène à sa fiche ; la petite étiquette est un nom courant, une taille ou une abréviation des fiches techniques.'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in showing our pixel, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans l’affichage de notre pixel, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For our pixel', 'Pour notre pixel'),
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
    madeIntro: t('This page was generated by AI. Its text and drawings were made by Claude (Anthropic), not by a display engineer. It is a guide for finding your way, not a reference: the numbers are rough orders of magnitude, and they differ between panels, makers and years.', 'Cette page a été générée par IA. Ses textes et ses dessins ont été faits par Claude (Anthropic), pas par un ingénieur en affichage. C’est un guide pour s’orienter, pas une référence : les chiffres sont des ordres de grandeur, et ils varient selon les dalles, les fabricants et les années.'),
    why: t('The graphics card page stops when the image leaves for the screen: the maker of this site wanted to see the rest of the trip, up to the light.', 'La page sur la carte graphique s’arrête quand l’image part vers l’écran : l’auteur de ce site voulait voir la suite du trajet, jusqu’à la lumière.'),
    how: [
      t('Claude Opus 5.6, in Claude Code, fixed the list of parts, their ids and the journey of one pixel, starting from the image computed on the graphics card page, so that cards, steps and drawings point at each other.', 'Claude Opus 5.6, dans Claude Code, a fixé la liste des pièces, leurs identifiants et le trajet d’un pixel, à partir de l’image calculée sur la page de la carte graphique, pour que fiches, étapes et dessins se répondent.'),
      t('One agent wrote the cards, family by family, checked part of the numbers in public datasheets and patents, and drew one isometric figure per zoom level with the anatomy skill (MIT).', 'Un agent a écrit les fiches, famille par famille, vérifié une partie des chiffres dans des fiches techniques et des brevets publics, et dessiné une figure isométrique par niveau de zoom avec le skill anatomy (MIT).'),
      t('A check made sure every link and every step points to a card that exists, and every layer to a layer of this library.', 'Une vérification s’est assurée que chaque lien et chaque étape pointent vers une fiche existante, et chaque couche vers une couche de cette bibliothèque.'),
    ],
    limits: t('Those checks are mostly about structure, not facts. Numbers were not reviewed line by line by a person, and the voltages and overdrive value of our pixel are plausible examples, not measurements: check a figure in the datasheet of the panel before relying on it.', 'Ces vérifications portent surtout sur la structure, pas sur les faits. Les chiffres n’ont pas été relus ligne à ligne par une personne, et les tensions et la valeur d’overdrive de notre pixel sont des exemples plausibles, pas des mesures : vérifie un chiffre dans la fiche technique de la dalle avant de t’y fier.'),
  }
}
