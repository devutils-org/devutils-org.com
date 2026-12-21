// The security lens: the stack seen from cybersecurity. Its kinds of node,
// their colours and every sentence of the page; the data is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

export const PROMPT = `dans un but pedagogique,

https://devutils-org.com/library/#data ,

Je veux bien que tu checkes ce lien. J'ai mis dedans toute la computing stack. C'est une sorte de map de la couche physique jusqu'à l'intelligence artificielle. Maintenant, l'idée, c'est d'étudier la cybersécurité et sur quel stack elle peut intervenir. Donc, par couche, tu me mets si la cybersécurité peut intervenir ou pas, quels sont les différentes méthodes, les différentes failles disponibles, les différentes pratiques, est-ce que c'est du pentest, est-ce que c'est du reverse, et je veux que tu me génères un artefact ou un site web avec le knowledge graph un peu à la Obsidian. Inspire-toi de ce site. https://portfolio.devutils-org.com/ Il y a un knowledge graph dedans. Je veux à peu près les mêmes dispositions, les mêmes dimensions et tout. Le but est de découvrir la cybersécurité en long et en large avant de choisir une direction comme le reverse, le malware ou autre. Ça serait bien aussi pour chaque méthode de mettre ses dépendances. Par exemple, si on parle de man in the middle, la dépendance, ça serait le protocole ARP à connaître pour pratiquer ce type d'attaque. Il te faut plus d'infos ou ça va pour toi ?

le but est de savoir dans quel branche de secu je dois me spe apres le tronc commun de 42, n'hesite pas a utilise des workflows multi-agent pour aller plus vite, parralelise les taches inde`

export const PROMPT_EN = `for teaching purposes,

https://devutils-org.com/library/#data ,

Please check this link. I put the whole computing stack in it: a kind of map from the physical layer up to artificial intelligence. Now the idea is to study cybersecurity and which parts of the stack it can act on. So, layer by layer, tell me whether cybersecurity can act there or not, what the different methods are, the different flaws available, the different practices, whether it is pentesting, whether it is reverse engineering, and I want you to generate an artifact or a website with a somewhat Obsidian-like knowledge graph. Take inspiration from this site: https://portfolio.devutils-org.com/ There is a knowledge graph in it. I want roughly the same layout, the same dimensions and all. The goal is to discover cybersecurity far and wide before choosing a direction such as reverse engineering, malware or something else. It would also be good to give each method its dependencies. For example, for man in the middle, the dependency would be the ARP protocol, to know before practising that kind of attack. Do you need more information or is that fine?

the goal is to know which branch of security I should specialise in after the 42 common core; feel free to use multi-agent workflows to go faster, parallelise the independent tasks`

// the counts in the method come from the data, so they cannot drift from it
export const securityConfig = (nodes: number): LensConfig => ({
  view: 'security',
  storageKey: 'devutils-security-quiz-2',
  startNode: 'l13-arp-spoofing',
  kinds: [
    { key: 'attaque', color: '#ff8fab', en: ['Attacks', 'Attack'], fr: ['Attaques', 'Attaque'] },
    { key: 'faille', color: '#f2c46d', en: ['Flaws', 'Flaw'], fr: ['Failles', 'Faille'] },
    { key: 'defense', color: '#5fe0b5', en: ['Defences', 'Defence'], fr: ['Défenses', 'Défense'] },
    { key: 'pratique', color: '#a9abff', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'attack', label: ['Attacker', 'Côté attaque'] }, { key: 'defense', label: ['Defender', 'Côté défense'] }],
  counters: [['Countered by', 'Contré par'], ['Protects against', 'Protège contre']],
  discipline: ['Security', 'Sécurité'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('Security, layer by layer.', 'La sécurité, couche par couche.'),
      lede: t('Where security acts on each layer of the stack: the attacks, flaws, defences and practices that live there, what to know before practising each one, and the specialties they lead to. To explore security far and wide before choosing a branch.', 'Où la sécurité intervient sur chaque couche de la pile : les attaques, failles, défenses et pratiques qui y vivent, ce qu’il faut connaître avant de pratiquer chacune, et les spécialités où elles mènent. Pour explorer la sécurité en long et en large avant de choisir une branche.'),
      aiNote: t('Written by Claude from one prompt, to explore security before choosing a branch.', 'Écrit par Claude à partir d’un seul prompt, pour explorer la sécurité avant de choisir une branche.'),
      figs: {
        layers: t('layers, cryptography included', 'couches, crypto comprise'),
        core: t('where security is important or central', 'où la sécurité est importante ou centrale'),
        nodes: t('attacks, flaws, defences and practices', 'attaques, failles, défenses et pratiques'),
        prereqs: t('prerequisites', 'notions prérequises'),
        specs: t('specialties', 'spécialités'),
      },
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is an attack, a flaw, a defence, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est une attaque, une faille, une défense, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of security techniques by layer; the list below holds the same data', 'Graphe des techniques de sécurité par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: ARP, ROP, XSS, Kerberos…', 'Chercher : ARP, ROP, XSS, Kerberos…'),
      layersTitle: t('Where security acts', 'Où la sécurité intervient'),
      layersIntro: t('The weight of security on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what an attacker and a defender do there, and the specialties that work on it. The coloured bar is the share of each kind of node.', 'La place de la sécurité sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’y font un attaquant et un défenseur, et les spécialités qui y travaillent. La barre de couleur donne la part de chaque type de nœud.'),
      specsIntro: t('Fifteen branches, each with its day-to-day work, what the 42 common core already gives, the 42 projects that lead to it, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quinze branches, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets 42 qui y mènent, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la branche.'),
      madeIntro: t('This page was generated by AI. Its text, its links between notions and its specialty cards were written by Claude (Anthropic), not by a security professional. It is a map for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes, ses liens entre notions et ses fiches de spécialités ont été écrits par Claude (Anthropic), pas par un professionnel de la sécurité. C’est une carte pour s’orienter, pas une référence.'),
      why: t('A student at 42 Paris, at the end of the common core, wanted to see cybersecurity as a whole before choosing a branch: on which layer of the stack each attack, flaw and defence lives, what each one requires you to know first, and what each specialty looks like day to day. The prompt is the request as it was typed, unedited.', 'Un étudiant de 42 Paris, au bout du tronc commun, voulait voir la cybersécurité dans son ensemble avant de choisir une branche : sur quelle couche de la pile vit chaque attaque, chaque faille et chaque défense, ce qu’il faut connaître avant de la pratiquer, et à quoi ressemble chaque spécialité au quotidien. Le prompt est la demande telle qu’elle a été tapée, sans retouche.'),
      how: [
        t('Claude Opus 5.5, in Claude Code, read this library’s layers and the portfolio’s knowledge graph.', 'Claude Opus 5.5, dans Claude Code, a lu les couches de cette bibliothèque et le graphe de connaissances du portfolio.'),
        t('Eight agents wrote in parallel: seven took a group of layers each, one the specialties and the questions. They shared one list of prerequisite ids so that links cross layers.', 'Huit agents ont écrit en parallèle : sept avaient chacun un groupe de couches, un les spécialités et les questions. Ils partageaient une même liste d’identifiants de prérequis, pour que les liens traversent les couches.'),
        t(`A script merged the ${nodes} nodes and checked them: unique ids, prerequisites that exist, no cycle in the prerequisites, known specialties.`, `Un script a fusionné les ${nodes} nœuds et les a vérifiés : identifiants uniques, prérequis existants, aucun cycle dans les prérequis, spécialités connues.`),
        t('Eight more agents translated the French into English, keeping every id.', 'Huit autres agents ont traduit le français en anglais, en gardant chaque identifiant.'),
      ],
      limits: t('Those checks are about structure, not facts. Tools, real cases, certifications, 42 project names and the job market were not reviewed line by line by a person: check a technique in its own documentation before relying on it. Only practise these techniques on your own machines, on platforms made for it (Root-Me, Hack The Box, TryHackMe, pwn.college…) or within a scope you are authorised in writing to test.', 'Ces vérifications portent sur la structure, pas sur les faits. Outils, cas réels, certifications, noms de projets 42 et marché de l’emploi n’ont pas été relus ligne à ligne par une personne : vérifie une technique dans sa documentation avant de t’y fier. Ne pratique ces techniques que sur tes machines, sur des plateformes prévues pour (Root-Me, Hack The Box, TryHackMe, pwn.college…) ou dans un périmètre autorisé par écrit.'),
      prompts: [{ title: t('The prompt', 'Le prompt'), text: PROMPT, lang: 'fr', translation: lang === 'en' ? PROMPT_EN : undefined }],
    }
  },
})
