// The UX & design lens: the stack seen by a front-end profile drawn to
// design (product, interface, motion, design systems, creative coding, 3D…).
// Its kinds of node, their colours and every sentence of the page; the data
// is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

// the node whose card the panel shows first
export const START = 'c-visual-hierarchy'

export const uxConfig: LensConfig = {
  view: 'ux',
  storageKey: 'devutils-ux-quiz-2',
  startNode: START,
  kinds: [
    { key: 'materiau', color: '#a9abff', en: ['Materials', 'Material'], fr: ['Matières', 'Matière'] },
    { key: 'probleme', color: '#ff8fab', en: ['Problems', 'Problem'], fr: ['Problèmes', 'Problème'] },
    { key: 'technique', color: '#5fe0b5', en: ['Techniques', 'Technique'], fr: ['Techniques', 'Technique'] },
    { key: 'pratique', color: '#f2c46d', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'create', label: ['What you create', 'Ce qu’on crée'] }, { key: 'evaluate', label: ['What you test and improve', 'Ce qu’on teste et améliore'] }],
  counters: [['Solved by', 'Résolu par'], ['Solves', 'Résout']],
  discipline: ['UX & design', 'UX & design'],
  branches: ['Directions', 'Directions'],
  byBranch: ['By direction', 'Par direction'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('UX & design, layer by layer.', 'L’UX et le design, couche par couche.'),
      lede: t('Design in computing, for a very front-end profile, on each layer of the stack: the materials you create with, the problems users run into, the techniques that solve them and the practices of the trade, what to know before each one, and the directions they lead to, from product design to creative coding.', 'Le design en informatique, pour un profil très front-end, sur chaque couche de la pile : les matières avec lesquelles on crée, les problèmes que rencontrent les utilisateurs, les techniques qui les résolvent et les pratiques du métier, ce qu’il faut connaître avant chacun, et les directions où ils mènent, du product design au creative coding.'),
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a material, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est une matière, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of UX and design by layer; the list below holds the same data', 'Graphe de l’UX et du design par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: typography, shaders, WCAG, tokens…', 'Chercher : typographie, shaders, WCAG, tokens…'),
      layersTitle: t('Where design acts', 'Où le design intervient'),
      layersIntro: t('The weight of design on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you create there and what you test and improve, and the directions that work on it. The coloured bar is the share of each kind of node.', 'La place du design sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y crée et ce qu’on y teste et améliore, et les directions qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fourteen directions, each with its day-to-day work, what the 42 common core already gives, related projects, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quatorze directions, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la direction.'),
    }
  },
}
