// The system design lens: the stack seen by a full-stack developer who
// architects (scaling, databases, trade-offs). Its kinds of node, their
// colours and every sentence of the page; the data is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

// the node whose card the panel shows first
export const START = 'c-cache'

export const sysdesignConfig: LensConfig = {
  view: 'sysdesign',
  storageKey: 'devutils-sysdesign-quiz-2',
  startNode: START,
  kinds: [
    { key: 'brique', color: '#a9abff', en: ['Building blocks', 'Building block'], fr: ['Briques', 'Brique'] },
    { key: 'probleme', color: '#ff8fab', en: ['Problems', 'Problem'], fr: ['Problèmes', 'Problème'] },
    { key: 'pattern', color: '#5fe0b5', en: ['Patterns', 'Pattern'], fr: ['Patterns', 'Pattern'] },
    { key: 'pratique', color: '#f2c46d', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'design', label: ['What you design', 'Ce qu’on conçoit'] }, { key: 'tradeoffs', label: ['Trade-offs to weigh', 'Les compromis à arbitrer'] }],
  counters: [['Solved by', 'Résolu par'], ['Solves', 'Résout']],
  discipline: ['System design', 'System design'],
  branches: ['Directions', 'Directions'],
  byBranch: ['By direction', 'Par direction'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('System design, layer by layer.', 'Le system design, couche par couche.'),
      lede: t('Software architecture for a full-stack developer, on each layer of the stack: the building blocks to assemble, the databases and when to choose each, the problems that come with scale, the patterns that solve them and the practices of the trade, what to know before each one, and the directions they lead to.', 'L’architecture logicielle pour un développeur full stack, sur chaque couche de la pile : les briques à assembler, les bases de données et quand choisir chacune, les problèmes qui arrivent avec la charge, les patterns qui les résolvent et les pratiques du métier, ce qu’il faut connaître avant chacun, et les directions où ils mènent.'),
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a building block, a problem, a pattern, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est une brique, un problème, un pattern, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of system design by layer; the list below holds the same data', 'Graphe du system design par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: sharding, Redis, CQRS, CDN…', 'Chercher : sharding, Redis, CQRS, CDN…'),
      layersTitle: t('Where system design acts', 'Où le system design intervient'),
      layersIntro: t('The weight of system design on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you design there and the trade-offs to weigh, and the directions that work on it. The coloured bar is the share of each kind of node.', 'La place du system design sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y conçoit et les compromis à y arbitrer, et les directions qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fourteen directions, each with its day-to-day work, what the 42 common core already gives, related projects, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quatorze directions, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la direction.'),
    }
  },
}
