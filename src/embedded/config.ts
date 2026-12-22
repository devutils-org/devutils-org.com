// The embedded lens: the stack seen from microcontrollers, FPGAs, chips,
// boards and connected devices. Its kinds of node, their colours and every
// sentence of the page; the data is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

// the node whose card the panel shows first
export const START = 'c-interrupts'

export const embeddedConfig: LensConfig = {
  view: 'embedded',
  storageKey: 'devutils-embedded-quiz-1',
  startNode: START,
  kinds: [
    { key: 'composant', color: '#a9abff', en: ['Parts', 'Part'], fr: ['Composants', 'Composant'] },
    { key: 'probleme', color: '#ff8fab', en: ['Problems', 'Problem'], fr: ['Problèmes', 'Problème'] },
    { key: 'technique', color: '#5fe0b5', en: ['Techniques', 'Technique'], fr: ['Techniques', 'Technique'] },
    { key: 'pratique', color: '#f2c46d', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'build', label: ['What you design or program', 'Ce qu’on conçoit ou programme'] }, { key: 'debug', label: ['What you test, measure and debug', 'Ce qu’on teste, mesure et débogue'] }],
  counters: [['Solved by', 'Résolu par'], ['Solves', 'Résout']],
  discipline: ['Embedded', 'Embarqué'],
  branches: ['Trades', 'Métiers'],
  byBranch: ['By trade', 'Par métier'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('Embedded and low level, layer by layer.', 'L’embarqué et le bas niveau, couche par couche.'),
      lede: t('The trades closest to the hardware on each layer of the stack: microcontroller firmware, real time, embedded Linux, FPGAs, chip design and verification, electronics and boards, connected devices, robotics and safety-critical systems. The parts, the problems they meet, the techniques that solve them and the practices of the trade, what to know before each one, and the trades they lead to.', 'Les métiers les plus proches du matériel sur chaque couche de la pile : firmware de microcontrôleur, temps réel, Linux embarqué, FPGA, conception et vérification de puces, électronique et cartes, objets connectés, robotique et systèmes critiques. Les composants, les problèmes qu’ils posent, les techniques qui les résolvent et les pratiques du métier, ce qu’il faut connaître avant chacun, et les métiers où ils mènent.'),
      journeyTitle: t('From the sensor to the cloud, and back', 'Du capteur au cloud, et retour'),
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a part, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card, the whole chain of prerequisites to learn, in order, and the matching cards of the Hardware page.', 'Chaque grand cercle est une couche ; chaque point est un composant, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche, toute la chaîne de prérequis à apprendre, dans l’ordre, et les fiches de la page Matériel qui vont avec.'),
      graphCaption: t('Graph of embedded and low-level work by layer; the list below holds the same data', 'Graphe de l’embarqué et du bas niveau par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: interrupt, I2C, FreeRTOS, FPGA, timing…', 'Chercher : interruption, I2C, FreeRTOS, FPGA, timing…'),
      layersTitle: t('Where embedded work happens', 'Où l’embarqué intervient'),
      layersIntro: t('The weight of embedded and low-level work on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you design or program there and what you test and debug, and the trades that work on it. The coloured bar is the share of each kind of node.', 'La place de l’embarqué et du bas niveau sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y conçoit ou programme et ce qu’on y teste et débogue, et les métiers qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fifteen trades, from firmware to chip design, each with its day-to-day work, what the 42 common core already gives, related projects, first steps with affordable hardware and the market. The number counts the nodes of the graph that belong to it.', 'Quinze métiers, du firmware à la conception de puces, chacun avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes avec du matériel abordable et le marché. Le chiffre compte les nœuds du graphe qui relèvent du métier.'),
    }
  },
}
