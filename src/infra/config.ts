// The infra lens: the stack seen from the people who run software — system
// administration, networks, cloud, DevOps, CI/CD, Kubernetes, SRE, DevSecOps.
// Its kinds of node, their colours and every sentence of the page; the data,
// the path of a commit to production included, is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

// the node whose card the panel shows first
export const START = 'c-cd'

export const infraConfig: LensConfig = {
  view: 'infra',
  storageKey: 'devutils-infra-quiz-1',
  startNode: START,
  kinds: [
    { key: 'outil', color: '#a9abff', en: ['Tools', 'Tool'], fr: ['Outils', 'Outil'] },
    { key: 'probleme', color: '#ff8fab', en: ['Problems', 'Problem'], fr: ['Problèmes', 'Problème'] },
    { key: 'technique', color: '#5fe0b5', en: ['Techniques', 'Technique'], fr: ['Techniques', 'Technique'] },
    { key: 'pratique', color: '#f2c46d', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'build', label: ['What you set up and automate', 'Ce qu’on met en place et automatise'] }, { key: 'run', label: ['What you watch and repair', 'Ce qu’on surveille et répare'] }],
  counters: [['Solved by', 'Résolu par'], ['Solves', 'Résout']],
  discipline: ['Infra', 'Infra'],
  branches: ['Trades', 'Métiers'],
  byBranch: ['By trade', 'Par métier'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('Infra and DevOps, layer by layer.', 'L’infra et le DevOps, couche par couche.'),
      lede: t('The trades that keep software running, on each layer of the stack: system administration, networks, datacenters, cloud, DevOps and infrastructure as code, CI/CD and deployment, Kubernetes, platform engineering, SRE, observability and DevSecOps. First the path of one commit to production, then the tools, the problems, the techniques and the practices, what to know before each one, and the trades they lead to.', 'Les métiers qui font tourner le logiciel, sur chaque couche de la pile : administration système, réseau, datacenter, cloud, DevOps et infrastructure as code, CI/CD et déploiement, Kubernetes, platform engineering, SRE, observabilité et DevSecOps. D’abord le trajet d’un commit jusqu’à la production, puis les outils, les problèmes, les techniques et les pratiques, ce qu’il faut connaître avant chacun, et les métiers où ils mènent.'),
      journeyTitle: t('From git push to production', 'Du git push à la production'),
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is a tool, a problem, a technique, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order. A name in the journey above opens its card here.', 'Chaque grand cercle est une couche ; chaque point est un outil, un problème, une technique, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre. Un nom dans le trajet plus haut ouvre sa fiche ici.'),
      graphCaption: t('Graph of infrastructure work by layer; the list below holds the same data', 'Graphe des métiers de l’infra par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: DNS, Terraform, canary, SLO, Kubernetes…', 'Chercher : DNS, Terraform, canary, SLO, Kubernetes…'),
      layersTitle: t('Where infra work happens', 'Où l’infra intervient'),
      layersIntro: t('The weight of infrastructure work on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what you set up and automate there and what you watch and repair, and the trades that work on it. The coloured bar is the share of each kind of node.', 'La place du travail d’infra sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’on y met en place et automatise et ce qu’on y surveille et répare, et les métiers qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fifteen trades, from the server room to the cloud bill, each with its day-to-day work, what the 42 common core already gives, related projects, first steps and the market. DevOps began as a culture, bringing development and operations together, before it became a job title. The number counts the nodes of the graph that belong to the trade.', 'Quinze métiers, de la salle serveur à la facture du cloud, chacun avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets en rapport, les premières étapes et le marché. DevOps est d’abord une culture, qui rapproche développement et exploitation, avant d’être un intitulé de poste. Le chiffre compte les nœuds du graphe qui relèvent du métier.'),
    }
  },
}
