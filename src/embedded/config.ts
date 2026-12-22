// The embedded lens: the stack seen from microcontrollers, FPGAs, chips,
// boards and connected devices. Its kinds of node, their colours and every
// sentence of the page; the data is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

// the node whose card the panel shows first
export const START = 'c-interrupts'

export const embeddedConfig = (nodes: number, start = START): LensConfig => ({
  view: 'embedded',
  storageKey: 'devutils-embedded-quiz-1',
  startNode: start,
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
      aiNote: t('Written by Claude, applying the prompt of the Security view to embedded and low-level work, to explore it before choosing a trade.', 'Écrit par Claude en appliquant le prompt de la vue Sécurité à l’embarqué et au bas niveau, pour l’explorer avant de choisir un métier.'),
      figs: {
        layers: t('layers, two rails included', 'couches, deux rails compris'),
        core: t('where embedded work is important or central', 'où le travail embarqué est important ou central'),
        nodes: t('parts, problems, techniques and practices', 'composants, problèmes, techniques et pratiques'),
        prereqs: t('prerequisites', 'notions prérequises'),
        specs: t('trades', 'métiers'),
      },
      journeyTitle: t('From the sensor to the cloud, and back', 'Du capteur au cloud, et retour'),
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a part, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card, the whole chain of prerequisites to learn, in order, and the matching cards of the Hardware page.', 'Chaque grand cercle est une couche ; chaque point est un composant, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche, toute la chaîne de prérequis à apprendre, dans l’ordre, et les fiches de la page Matériel qui vont avec.'),
      graphCaption: t('Graph of embedded and low-level work by layer; the list below holds the same data', 'Graphe de l’embarqué et du bas niveau par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: interrupt, I2C, FreeRTOS, FPGA, timing…', 'Chercher : interruption, I2C, FreeRTOS, FPGA, timing…'),
      layersTitle: t('Where embedded work happens', 'Où l’embarqué intervient'),
      layersIntro: t('The weight of embedded and low-level work on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you design or program there and what you test and debug, and the trades that work on it. The coloured bar is the share of each kind of node.', 'La place de l’embarqué et du bas niveau sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y conçoit ou programme et ce qu’on y teste et débogue, et les métiers qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fifteen trades, from firmware to chip design, each with its day-to-day work, what the 42 common core already gives, related projects, first steps with affordable hardware and the market. The number counts the nodes of the graph that belong to it.', 'Quinze métiers, du firmware à la conception de puces, chacun avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes avec du matériel abordable et le marché. Le chiffre compte les nœuds du graphe qui relèvent du métier.'),
      madeIntro: t('This page was generated by AI. Its text, its links between notions and its trade cards were written by Claude (Anthropic), not by an embedded or hardware engineer. It is a map for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes, ses liens entre notions et ses fiches métiers ont été écrits par Claude (Anthropic), pas par un ingénieur embarqué ou matériel. C’est une carte pour s’orienter, pas une référence.'),
      why: t('A student at 42 Paris first asked for this map for security, to choose a branch after the common core. Starting from that prompt, the same idea was then applied to other fields. Embedded work was only one branch of the Systems engineering view; this page gives the trades close to the hardware their own map: microcontrollers, FPGAs, ASICs, electronics and the low-level side of connected devices.', 'Un étudiant de 42 Paris a d’abord demandé cette carte pour la sécurité, pour choisir une branche après le tronc commun. En partant de ce prompt, la même idée a ensuite été appliquée à d’autres domaines. L’embarqué n’était qu’une branche de la vue Ingénierie système ; cette page donne aux métiers proches du matériel leur propre carte : microcontrôleurs, FPGA, ASIC, électronique et le bas niveau des objets connectés.'),
      how: [
        t('Claude Opus 5.5, in Claude Code, reused the method of the Security view and this library’s layers.', 'Claude Opus 5.5, dans Claude Code, a repris la méthode de la vue Sécurité et les couches de cette bibliothèque.'),
        t('Nine agents wrote in parallel: eight took a part of the stack each, one the trades and the orientation questions. They shared one list of prerequisite ids so that links cross layers, and the ids of the Hardware page’s cards so that a node can point to the part it is about.', 'Neuf agents ont écrit en parallèle : huit avaient chacun une partie de la pile, un les métiers et les questions d’orientation. Ils partageaient une même liste d’identifiants de prérequis, pour que les liens traversent les couches, et les identifiants des fiches de la page Matériel, pour qu’un nœud puisse renvoyer à la pièce dont il parle.'),
        t(`A script (scripts/lens-merge.py) merged the ${nodes} nodes and checked them: unique ids, prerequisites that exist, no cycle in the prerequisites, known trades, Hardware cards that exist.`, `Un script (scripts/lens-merge.py) a fusionné les ${nodes} nœuds et les a vérifiés : identifiants uniques, prérequis existants, aucun cycle dans les prérequis, métiers connus, fiches Matériel existantes.`),
        t('More agents translated the French into English, keeping every id.', 'D’autres agents ont traduit le français en anglais, en gardant chaque identifiant.'),
        t('Claude then wrote the journey of a connected thermostat, naming only nodes that exist, and drew one isometric figure per phase with the anatomy skill (MIT); the durations are typical orders of magnitude.', 'Claude a ensuite écrit le trajet d’un thermostat connecté, en ne nommant que des nœuds existants, et dessiné une figure isométrique par phase avec le skill anatomy (MIT) ; les durées sont des ordres de grandeur typiques.'),
      ],
      limits: t('Those checks are about structure, not facts. Parts, standards, tools, dates and the job market were not reviewed line by line by a person: check a part in its datasheet and a standard in its text before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Composants, normes, outils, dates et marché de l’emploi n’ont pas été relus ligne à ligne par une personne : vérifie un composant dans sa datasheet et une norme dans son texte avant de t’y fier.'),
      prompts: [],
    }
  },
})
