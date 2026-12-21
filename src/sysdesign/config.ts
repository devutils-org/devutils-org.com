// The system design lens: the stack seen by a full-stack developer who
// architects (scaling, databases, trade-offs). Its kinds of node, their
// colours and every sentence of the page; the data is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'
import { PROMPT as FIRST, PROMPT_EN as FIRST_EN } from '../security/config.ts'

export const PROMPT = `Ok, maintenant que tu as compris l'idée, je voudrais aussi faire un test pour tout ce qui est architecture, système design, parce que j'ai un pote qui veut faire ça. Et en gros, c'est un peu ce qu'on cherche aujourd'hui chez les ingénieurs, c'est de connaître un peu l'architecture, comment on peut la scale, les différences entre les différentes DB et un peu tout ça quoi pour un développeur full stack. Du coup, je voudrais que tu me fasses une pour ça. T'arrives à comprendre le métier que je vise ou pas du tout ?`

export const PROMPT_EN = `Ok, now that you get the idea, I would also like to try it for everything around architecture and system design, because I have a friend who wants to do that. Basically, it is a bit what is expected of engineers today: knowing some architecture, how to scale it, the differences between the various databases, and all of that, for a full-stack developer. So I would like you to make one for that. Can you understand the job I have in mind, or not at all?`

// the node whose card the panel shows first
export const START = 'c-cache'

export const sysdesignConfig = (nodes: number, start = START): LensConfig => ({
  view: 'sysdesign',
  storageKey: 'devutils-sysdesign-quiz',
  startNode: start,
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
      aiNote: t('Written by Claude from two prompts, to explore software architecture and system design before choosing a direction.', 'Écrit par Claude à partir de deux prompts, pour explorer l’architecture logicielle et le system design avant de choisir une direction.'),
      figs: {
        layers: t('layers, two rails included', 'couches, deux rails compris'),
        core: t('where system design is important or central', 'où le system design est important ou central'),
        nodes: t('building blocks, problems, patterns and practices', 'briques, problèmes, patterns et pratiques'),
        prereqs: t('prerequisites', 'notions prérequises'),
        specs: t('directions', 'directions'),
      },
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a building block, a problem, a pattern, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est une brique, un problème, un pattern, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of system design by layer; the list below holds the same data', 'Graphe du system design par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: sharding, Redis, CQRS, CDN…', 'Chercher : sharding, Redis, CQRS, CDN…'),
      layersTitle: t('Where system design acts', 'Où le system design intervient'),
      layersIntro: t('The weight of system design on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you design there and the trade-offs to weigh, and the directions that work on it. The coloured bar is the share of each kind of node.', 'La place du system design sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y conçoit et les compromis à y arbitrer, et les directions qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fourteen directions, each with its day-to-day work, what the 42 common core already gives, related projects, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quatorze directions, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la direction.'),
      madeIntro: t('This page was generated by AI. Its text, its links between notions and its direction cards were written by Claude (Anthropic), not by a software architect. It is a map for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes, ses liens entre notions et ses fiches de directions ont été écrits par Claude (Anthropic), pas par un architecte logiciel. C’est une carte pour s’orienter, pas une référence.'),
      why: t('After the Security and Systems engineering views, the same map was asked for software architecture and system design, for a friend aiming at it: what is expected of engineers today, knowing how to design an application, scale it and choose between databases, as a full-stack developer. Both prompts are shown as they were typed, unedited: the first set the method, the second the subject.', 'Après les vues Sécurité et Ingénierie système, la même carte a été demandée pour l’architecture logicielle et le system design, pour un ami qui vise ce métier : ce qu’on attend aujourd’hui des ingénieurs, savoir concevoir une application, la faire passer à l’échelle et choisir entre les bases de données, en développeur full stack. Les deux prompts sont donnés tels qu’ils ont été tapés, sans retouche : le premier a fixé la méthode, le second le sujet.'),
      how: [
        t('Claude Opus 5.5, in Claude Code, reused the method of the Security view and this library’s layers.', 'Claude Opus 5.5, dans Claude Code, a repris la méthode de la vue Sécurité et les couches de cette bibliothèque.'),
        t('Eight agents wrote in parallel: seven took a group of layers each (the foundations and security rails included), one the directions and the questions. They shared one list of prerequisite ids so that links cross layers.', 'Huit agents ont écrit en parallèle : sept avaient chacun un groupe de couches (rails des fondations et de la sécurité compris), un les directions et les questions. Ils partageaient une même liste d’identifiants de prérequis, pour que les liens traversent les couches.'),
        t(`A script (scripts/lens-merge.py) merged the ${nodes} nodes and checked them: unique ids, prerequisites that exist, no cycle in the prerequisites, known directions.`, `Un script (scripts/lens-merge.py) a fusionné les ${nodes} nœuds et les a vérifiés : identifiants uniques, prérequis existants, aucun cycle dans les prérequis, directions connues.`),
        t('More agents translated the French into English, keeping every id.', 'D’autres agents ont traduit le français en anglais, en gardant chaque identifiant.'),
      ],
      limits: t('Those checks are about structure, not facts. Technologies, published architectures, incidents, certifications and the job market were not reviewed line by line by a person: check a database or a pattern in its own documentation before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Technologies, architectures publiées, incidents, certifications et marché de l’emploi n’ont pas été relus ligne à ligne par une personne : vérifie une base ou un pattern dans sa documentation avant de t’y fier.'),
      prompts: [
        { title: t('The first prompt (the method)', 'Le premier prompt (la méthode)'), text: FIRST, lang: 'fr', translation: lang === 'en' ? FIRST_EN : undefined },
        { title: t('The prompt for system design', 'Le prompt du system design'), text: PROMPT, lang: 'fr', translation: lang === 'en' ? PROMPT_EN : undefined },
      ],
    }
  },
})
