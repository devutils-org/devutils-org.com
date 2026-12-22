// The systems engineering lens: the stack seen by a systems engineer. Its
// kinds of node, their colours and every sentence of the page; the data is
// in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

// the node whose card the panel shows first
export const START = 'c-virtual-memory'

export const systemsConfig: LensConfig = {
  view: 'systems',
  storageKey: 'devutils-systems-quiz-2',
  startNode: START,
  kinds: [
    { key: 'mecanisme', color: '#a9abff', en: ['Mechanisms', 'Mechanism'], fr: ['Mécanismes', 'Mécanisme'] },
    { key: 'probleme', color: '#ff8fab', en: ['Problems', 'Problem'], fr: ['Problèmes', 'Problème'] },
    { key: 'technique', color: '#5fe0b5', en: ['Techniques', 'Technique'], fr: ['Techniques', 'Technique'] },
    { key: 'pratique', color: '#f2c46d', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'build', label: ['What you build', 'Ce qu’on construit'] }, { key: 'run', label: ['What you measure and fix', 'Ce qu’on mesure et répare'] }],
  counters: [['Solved by', 'Résolu par'], ['Solves', 'Résout']],
  discipline: ['Systems engineering', 'Ingénierie système'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('Systems engineering, layer by layer.', 'L’ingénierie système, couche par couche.'),
      lede: t('What a systems engineer builds, measures and fixes on each layer of the stack: the mechanisms to understand, the problems that show up in production, the techniques that solve them and the practices of the trade, what to know before each one, and the specialties they lead to. To explore systems engineering far and wide before choosing a direction.', 'Ce qu’un ingénieur système construit, mesure et répare sur chaque couche de la pile : les mécanismes à comprendre, les problèmes qui surgissent en production, les techniques qui les résolvent et les pratiques du métier, ce qu’il faut connaître avant chacun, et les spécialités où ils mènent. Pour explorer l’ingénierie système en long et en large avant de choisir une direction.'),
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a mechanism, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est un mécanisme, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of systems engineering by layer; the list below holds the same data', 'Graphe de l’ingénierie système par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: TLB, io_uring, eBPF, Raft…', 'Chercher : TLB, io_uring, eBPF, Raft…'),
      layersTitle: t('Where systems engineering acts', 'Où l’ingénierie système intervient'),
      layersIntro: t('The weight of systems engineering on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you build there and what you measure and fix, and the specialties that work on it. The coloured bar is the share of each kind of node.', 'La place de l’ingénierie système sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y construit et ce qu’on y mesure et répare, et les spécialités qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fifteen directions, each with its day-to-day work, what the 42 common core already gives, the 42 projects that lead to it, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quinze directions, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets 42 qui y mènent, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la direction.'),
    }
  },
}
