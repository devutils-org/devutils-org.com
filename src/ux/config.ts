// The UX & design lens: the stack seen by a front-end profile drawn to
// design (product, interface, motion, design systems, creative coding, 3D…).
// Its kinds of node, their colours and every sentence of the page; the data
// is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'
import { PROMPT as FIRST, PROMPT_EN as FIRST_EN } from '../security/config.ts'

export const PROMPT = `Ok, intéressant. Je vérifie tout ça un peu plus tard. Maintenant, je voudrais que tu fasses la même chose pour l'UX et le design de manière générale dans l'informatique. Donc ça peut être produit, creative coding, etc. Donc plus pour un profil très front-end.`

export const PROMPT_EN = `Ok, interesting. I will check all of that a bit later. Now I would like you to do the same for UX and design in general in computing. So that can be product, creative coding, etc. So more for a very front-end profile.`

// the node whose card the panel shows first
export const START = 'c-visual-hierarchy'

export const uxConfig = (nodes: number, start = START): LensConfig => ({
  view: 'ux',
  storageKey: 'devutils-ux-quiz',
  startNode: start,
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
      aiNote: t('Written by Claude from two prompts, to explore UX and design before choosing a direction.', 'Écrit par Claude à partir de deux prompts, pour explorer l’UX et le design avant de choisir une direction.'),
      figs: {
        layers: t('layers, two rails included', 'couches, deux rails compris'),
        core: t('where design is important or central', 'où le design est important ou central'),
        nodes: t('materials, problems, techniques and practices', 'matières, problèmes, techniques et pratiques'),
        prereqs: t('prerequisites', 'notions prérequises'),
        specs: t('directions', 'directions'),
      },
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a material, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est une matière, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of UX and design by layer; the list below holds the same data', 'Graphe de l’UX et du design par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: typography, shaders, WCAG, tokens…', 'Chercher : typographie, shaders, WCAG, tokens…'),
      layersTitle: t('Where design acts', 'Où le design intervient'),
      layersIntro: t('The weight of design on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you create there and what you test and improve, and the directions that work on it. The coloured bar is the share of each kind of node.', 'La place du design sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y crée et ce qu’on y teste et améliore, et les directions qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fourteen directions, each with its day-to-day work, what the 42 common core already gives, related projects, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quatorze directions, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la direction.'),
      madeIntro: t('This page was generated by AI. Its text, its links between notions and its direction cards were written by Claude (Anthropic), not by a designer. It is a map for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes, ses liens entre notions et ses fiches de directions ont été écrits par Claude (Anthropic), pas par un designer. C’est une carte pour s’orienter, pas une référence.'),
      why: t('After the Security, Systems engineering and System design views, the same map was asked for UX and design in computing in general, for a very front-end profile: product, interface, interaction, creative coding and the rest. Both prompts are shown as they were typed, unedited: the first set the method, the second the subject.', 'Après les vues Sécurité, Ingénierie système et System design, la même carte a été demandée pour l’UX et le design en informatique en général, pour un profil très front-end : produit, interface, interaction, creative coding et le reste. Les deux prompts sont donnés tels qu’ils ont été tapés, sans retouche : le premier a fixé la méthode, le second le sujet.'),
      how: [
        t('Claude Opus 5.5, in Claude Code, reused the method of the Security view and this library’s layers.', 'Claude Opus 5.5, dans Claude Code, a repris la méthode de la vue Sécurité et les couches de cette bibliothèque.'),
        t('Eight agents wrote in parallel: seven took a part of the stack each (the applications layer split in three: UX and product, interface and design systems, creative coding and 3D), one the directions and the questions. They shared one list of prerequisite ids so that links cross layers.', 'Huit agents ont écrit en parallèle : sept avaient chacun une partie de la pile (la couche applications coupée en trois : UX et produit, interface et design systems, creative coding et 3D), un les directions et les questions. Ils partageaient une même liste d’identifiants de prérequis, pour que les liens traversent les couches.'),
        t(`A script (scripts/lens-merge.py) merged the ${nodes} nodes and checked them: unique ids, prerequisites that exist, no cycle in the prerequisites, known directions.`, `Un script (scripts/lens-merge.py) a fusionné les ${nodes} nœuds et les a vérifiés : identifiants uniques, prérequis existants, aucun cycle dans les prérequis, directions connues.`),
        t('More agents translated the French into English, keeping every id.', 'D’autres agents ont traduit le français en anglais, en gardant chaque identifiant.'),
      ],
      limits: t('Those checks are about structure, not facts. Tools, works, studies, certifications and the job market were not reviewed line by line by a person: check a guideline in its source (WCAG, platform guidelines, the tool’s documentation) before relying on it. In design, a portfolio of real work says more than any map.', 'Ces vérifications portent sur la structure, pas sur les faits. Outils, œuvres, études, certifications et marché de l’emploi n’ont pas été relus ligne à ligne par une personne : vérifie une règle dans sa source (WCAG, guidelines de plateforme, documentation de l’outil) avant de t’y fier. En design, un portfolio de vrais projets en dit plus que n’importe quelle carte.'),
      prompts: [
        { title: t('The first prompt (the method)', 'Le premier prompt (la méthode)'), text: FIRST, lang: 'fr', translation: lang === 'en' ? FIRST_EN : undefined },
        { title: t('The prompt for UX & design', 'Le prompt de l’UX & design'), text: PROMPT, lang: 'fr', translation: lang === 'en' ? PROMPT_EN : undefined },
      ],
    }
  },
})
