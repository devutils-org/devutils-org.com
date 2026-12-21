// The AI lens: the stack seen by someone learning AI, from the maths and
// classical machine learning to deep learning, LLMs and the hardware. Its
// kinds of node, their colours and every sentence of the page; the data is
// in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

// the node whose card the panel shows first
export const START = 'c-gradient-descent'

export const aiConfig = (nodes: number, start = START): LensConfig => ({
  view: 'ai',
  storageKey: 'devutils-ai-quiz-2',
  startNode: start,
  kinds: [
    { key: 'modele', color: '#a9abff', en: ['Models', 'Model'], fr: ['Modèles', 'Modèle'] },
    { key: 'probleme', color: '#ff8fab', en: ['Problems', 'Problem'], fr: ['Problèmes', 'Problème'] },
    { key: 'technique', color: '#5fe0b5', en: ['Techniques', 'Technique'], fr: ['Techniques', 'Technique'] },
    { key: 'pratique', color: '#f2c46d', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'build', label: ['What you build or train', 'Ce qu’on construit ou entraîne'] }, { key: 'measure', label: ['What you measure and improve', 'Ce qu’on mesure et améliore'] }],
  counters: [['Solved by', 'Résolu par'], ['Solves', 'Résout']],
  discipline: ['AI', 'IA'],
  branches: ['Directions', 'Directions'],
  byBranch: ['By direction', 'Par direction'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('AI, layer by layer.', 'L’IA, couche par couche.'),
      lede: t('Artificial intelligence on each layer of the stack, from its mathematical foundations and classical machine learning to deep learning, language models and the hardware they run on: the models, the problems they meet, the techniques that solve them and the practices of the trade, what to know before each one, and the directions they lead to.', 'L’intelligence artificielle sur chaque couche de la pile, de ses fondements mathématiques et du machine learning classique au deep learning, aux modèles de langage et au matériel qui les fait tourner : les modèles, les problèmes qu’ils rencontrent, les techniques qui les résolvent et les pratiques du métier, ce qu’il faut connaître avant chacun, et les directions où ils mènent.'),
      aiNote: t('Written by Claude, applying the prompt of the Security view to AI, to explore it before choosing a direction.', 'Écrit par Claude en appliquant le prompt de la vue Sécurité à l’IA, pour l’explorer avant de choisir une direction.'),
      figs: {
        layers: t('layers, two rails included', 'couches, deux rails compris'),
        core: t('where AI work is important or central', 'où le travail en IA est important ou central'),
        nodes: t('models, problems, techniques and practices', 'modèles, problèmes, techniques et pratiques'),
        prereqs: t('prerequisites', 'notions prérequises'),
        specs: t('directions', 'directions'),
      },
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a model, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est un modèle, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of AI by layer; the list below holds the same data', 'Graphe de l’IA par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: gradient, Random Forest, Transformer, LoRA…', 'Chercher : gradient, Random Forest, Transformer, LoRA…'),
      layersTitle: t('Where AI acts', 'Où l’IA intervient'),
      layersIntro: t('The weight of AI work on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you build or train there and what you measure and improve, and the directions that work on it. The coloured bar is the share of each kind of node.', 'La place du travail en IA sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y construit ou entraîne et ce qu’on y mesure et améliore, et les directions qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fourteen directions, each with its day-to-day work, what the 42 common core already gives, related projects, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quatorze directions, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la direction.'),
      madeIntro: t('This page was generated by AI. Its text, its links between notions and its direction cards were written by Claude (Anthropic), not by an AI researcher or engineer. It is a map for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes, ses liens entre notions et ses fiches de directions ont été écrits par Claude (Anthropic), pas par un chercheur ou un ingénieur en IA. C’est une carte pour s’orienter, pas une référence.'),
      why: t('A student at 42 Paris first asked for this map for security, to choose a branch after the common core. Starting from that prompt, the same idea was then applied to other fields: systems engineering, system design, UX and design, and AI. This page is the one for AI.', 'Un étudiant de 42 Paris a d’abord demandé cette carte pour la sécurité, pour choisir une branche après le tronc commun. En partant de ce prompt, la même idée a ensuite été appliquée à d’autres domaines : ingénierie système, system design, UX et design, et IA. Cette page est celle de l’IA.'),
      how: [
        t('Claude Opus 5.5, in Claude Code, reused the method of the Security view and this library’s layers. The path through classical machine learning and deep learning follows the two-part video “La carte de l’IA” by Machine Learnia (in French): the four parts of a learning system, regressions, gradient descent, regularisation, trees and Bayes, then the perceptron, backpropagation, optimisers, CNNs, RNNs and Transformers.', 'Claude Opus 5.5, dans Claude Code, a repris la méthode de la vue Sécurité et les couches de cette bibliothèque. Le parcours du machine learning classique et du deep learning suit les deux vidéos « La carte de l’IA » de Machine Learnia : les quatre composants d’un système d’apprentissage, les régressions, la descente de gradient, la régularisation, les arbres et Bayes, puis le perceptron, la rétropropagation, les optimiseurs, les CNN, les RNN et les Transformers.'),
        t('Eight agents wrote in parallel: seven took a part of the stack each (the AI layer split in three: classical machine learning, deep learning, language models and generative AI), one the directions. They shared one list of prerequisite ids so that links cross layers.', 'Huit agents ont écrit en parallèle : sept avaient chacun une partie de la pile (la couche IA coupée en trois : ML classique, deep learning, modèles de langage et IA générative), un les directions. Ils partageaient une même liste d’identifiants de prérequis, pour que les liens traversent les couches.'),
        t(`A script (scripts/lens-merge.py) merged the ${nodes} nodes and checked them: unique ids, prerequisites that exist, no cycle in the prerequisites, known directions.`, `Un script (scripts/lens-merge.py) a fusionné les ${nodes} nœuds et les a vérifiés : identifiants uniques, prérequis existants, aucun cycle dans les prérequis, directions connues.`),
        t('More agents translated the French into English, keeping every id, and wrote the orientation questions.', 'D’autres agents ont traduit le français en anglais, en gardant chaque identifiant, et ont écrit les questions d’orientation.'),
      ],
      limits: t('Those checks are about structure, not facts. Papers, dates, tools, certifications and the job market were not reviewed line by line by a person: check a model or a technique in its paper or its documentation before relying on it. The field moves fast: some cards will age.', 'Ces vérifications portent sur la structure, pas sur les faits. Articles, dates, outils, certifications et marché de l’emploi n’ont pas été relus ligne à ligne par une personne : vérifie un modèle ou une technique dans son article ou sa documentation avant de t’y fier. Le domaine va vite : certaines fiches vieilliront.'),
      prompts: [],
    }
  },
})
