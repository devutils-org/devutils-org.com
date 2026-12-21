// The systems engineering lens: the stack seen by a systems engineer. Its
// kinds of node, their colours and every sentence of the page; the data is
// in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'
import { PROMPT as FIRST, PROMPT_EN as FIRST_EN } from '../security/config.ts'

export const PROMPT = `tu peux me faire la meme avec le systems engineering car c ma spe en realite, tu reprends le prompt du debut et t'essaye de me generer la meme chose, fais le direct sur le site en local cette fois ci`

export const PROMPT_EN = `can you do the same for systems engineering, since that is actually my specialty: take the prompt from the start and try to generate the same thing for me, do it directly on the site locally this time`

// the node whose card the panel shows first
export const START = 'c-virtual-memory'

export const systemsConfig = (nodes: number, start = START): LensConfig => ({
  view: 'systems',
  storageKey: 'devutils-systems-quiz',
  startNode: start,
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
      aiNote: t('Written by Claude from two prompts, to explore systems engineering before choosing a direction.', 'Écrit par Claude à partir de deux prompts, pour explorer l’ingénierie système avant de choisir une direction.'),
      figs: {
        layers: t('layers, foundations included', 'couches, fondations comprises'),
        core: t('where systems engineering is important or central', 'où l’ingénierie système est importante ou centrale'),
        nodes: t('mechanisms, problems, techniques and practices', 'mécanismes, problèmes, techniques et pratiques'),
        prereqs: t('prerequisites', 'notions prérequises'),
        specs: t('specialties', 'spécialités'),
      },
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a mechanism, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est un mécanisme, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of systems engineering by layer; the list below holds the same data', 'Graphe de l’ingénierie système par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: TLB, io_uring, eBPF, Raft…', 'Chercher : TLB, io_uring, eBPF, Raft…'),
      layersTitle: t('Where systems engineering acts', 'Où l’ingénierie système intervient'),
      layersIntro: t('The weight of systems engineering on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you build there and what you measure and fix, and the specialties that work on it. The coloured bar is the share of each kind of node.', 'La place de l’ingénierie système sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y construit et ce qu’on y mesure et répare, et les spécialités qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fifteen directions, each with its day-to-day work, what the 42 common core already gives, the 42 projects that lead to it, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quinze directions, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets 42 qui y mènent, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la direction.'),
      madeIntro: t('This page was generated by AI. Its text, its links between notions and its specialty cards were written by Claude (Anthropic), not by a systems engineer. It is a map for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes, ses liens entre notions et ses fiches de spécialités ont été écrits par Claude (Anthropic), pas par un ingénieur système. C’est une carte pour s’orienter, pas une référence.'),
      why: t('A student at 42 Paris first asked for this map for security (the Security view). Systems engineering being their actual specialty, they then asked for the same map for it: on which layer each mechanism, problem and technique lives, what to know before each one, and what each direction looks like day to day. Both prompts are shown as they were typed, unedited.', 'Un étudiant de 42 Paris a d’abord demandé cette carte pour la sécurité (la vue Sécurité). L’ingénierie système étant en réalité sa spécialité, la même carte a ensuite été demandée pour elle : sur quelle couche vit chaque mécanisme, chaque problème et chaque technique, ce qu’il faut connaître avant chacun, et à quoi ressemble chaque direction au quotidien. Les deux prompts sont donnés tels qu’ils ont été tapés, sans retouche.'),
      how: [
        t('Claude Opus 5.5, in Claude Code, reused the method of the Security view and this library’s layers.', 'Claude Opus 5.5, dans Claude Code, a repris la méthode de la vue Sécurité et les couches de cette bibliothèque.'),
        t('Eight agents wrote in parallel: seven took a group of layers each (the foundations rail included), one the specialties and the questions. They shared one list of prerequisite ids so that links cross layers.', 'Huit agents ont écrit en parallèle : sept avaient chacun un groupe de couches (rail des fondations compris), un les spécialités et les questions. Ils partageaient une même liste d’identifiants de prérequis, pour que les liens traversent les couches.'),
        t(`A script (scripts/lens-merge.py) merged the ${nodes} nodes and checked them: unique ids, prerequisites that exist, no cycle in the prerequisites, known specialties.`, `Un script (scripts/lens-merge.py) a fusionné les ${nodes} nœuds et les a vérifiés : identifiants uniques, prérequis existants, aucun cycle dans les prérequis, spécialités connues.`),
        t('More agents translated the French into English, keeping every id.', 'D’autres agents ont traduit le français en anglais, en gardant chaque identifiant.'),
      ],
      limits: t('Those checks are about structure, not facts. Tools, real incidents, papers, certifications, 42 project names and the job market were not reviewed line by line by a person: check a mechanism in its documentation or its source code before relying on it.', 'Ces vérifications portent sur la structure, pas sur les faits. Outils, incidents réels, articles, certifications, noms de projets 42 et marché de l’emploi n’ont pas été relus ligne à ligne par une personne : vérifie un mécanisme dans sa documentation ou son code source avant de t’y fier.'),
      prompts: [
        { title: t('The first prompt (security)', 'Le premier prompt (sécurité)'), text: FIRST, lang: 'fr', translation: lang === 'en' ? FIRST_EN : undefined },
        { title: t('The second prompt (systems engineering)', 'Le second prompt (ingénierie système)'), text: PROMPT, lang: 'fr', translation: lang === 'en' ? PROMPT_EN : undefined },
      ],
    }
  },
})
