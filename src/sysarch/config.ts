// The system architecture page: how an application that fits on one machine
// becomes a system that serves millions of users. Its families, the map of
// scales and every sentence of the page; the cards and the running story are
// in data.*.json.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family, Zone } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'method', color: '#e6fbff', name: ['Method', 'Méthode'], line: ['How to think about a system before drawing it.', 'Comment penser un système avant de le dessiner.'] },
  { id: 'blocks', color: '#82e9ff', name: ['Building blocks', 'Les briques'], line: ['The pieces every large system is made of.', 'Les pièces dont tout grand système est fait.'] },
  { id: 'data', color: '#f2c46d', name: ['Data at scale', 'Les données à l’échelle'], line: ['Storing, copying and splitting data without losing it.', 'Stocker, copier et découper les données sans les perdre.'] },
  { id: 'communication', color: '#a9abff', name: ['Communication', 'Communication'], line: ['How the pieces talk to each other.', 'Comment les pièces se parlent.'] },
  { id: 'reliability', color: '#ff8fab', name: ['Reliability', 'Fiabilité'], line: ['Staying up when parts of the system fail.', 'Tenir debout quand des morceaux tombent.'] },
  { id: 'styles', color: '#5fe0b5', name: ['System styles', 'Styles de systèmes'], line: ['The overall shape of a system, and when each one fits.', 'La forme d’ensemble d’un système, et quand chacune convient.'] },
  { id: 'cases', color: '#d0a8ff', name: ['Case studies', 'Études de cas'], line: ['Classic systems, designed from scratch.', 'Des systèmes classiques, conçus de zéro.'] },
]

// the map: from one machine to the whole world
export const ZONES: Zone[] = [
  { zone: ['One machine', 'Une machine'], note: ['Everything in one place: simple, fast, and one failure away from going down.', 'Tout au même endroit : simple, rapide, et à une panne de l’arrêt.'], parts: [['single-server', ''], ['vertical-horizontal', ''], ['indexes', ''], ['cache', ''], ['workers', '']] },
  { zone: ['Several machines', 'Plusieurs machines'], note: ['Spread the load, and keep any one server replaceable.', 'Répartir la charge, et garder chaque serveur remplaçable.'], parts: [['load-balancer', ''], ['stateless', ''], ['reverse-proxy', ''], ['read-replicas', ''], ['message-queue', ''], ['object-storage', '']] },
  { zone: ['A datacenter, many services', 'Un datacenter, beaucoup de services'], note: ['Split the data and the teams; contain failures before they spread.', 'Découper les données et les équipes ; contenir les pannes avant qu’elles se propagent.'], parts: [['sharding', ''], ['microservices', ''], ['pub-sub', ''], ['circuit-breaker', ''], ['service-mesh', ''], ['observability', '']] },
  { zone: ['Several regions', 'Plusieurs régions'], note: ['Close to every user, and still up when a whole region goes down.', 'Près de chaque utilisateur, et debout même quand une région entière tombe.'], parts: [['cdn', ''], ['multi-region', ''], ['consistency-models', ''], ['cap-pacelc', ''], ['redundancy-failover', ''], ['disaster-recovery', '']] },
  { zone: ['At every scale', 'À chaque échelle'], note: ['The method does not change: needs, orders of magnitude, trade-offs. Inside each application, see Code architecture.', 'La méthode ne change pas : besoins, ordres de grandeur, compromis. À l’intérieur de chaque application, voir Architecture du code.'], parts: [['requirements', ''], ['back-of-envelope', ''], ['latency-numbers', ''], ['tradeoffs', ''], ['sla-slo', '']], wide: true },
]

export function sysarchWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('System architecture, from one server to millions of users.', 'L’architecture système, d’un serveur à des millions d’utilisateurs.'),
    lede: t('How an application that fits on one machine becomes a system that serves millions: load balancers, caches, replicas, queues, sharding, retries and circuit breakers, several regions. Each brick arrives when a real pain calls for it, and each one has a price. Each card says what problem a brick solves, shows it in code or configuration, and says when not to use it.', 'Comment une application qui tient sur une machine devient un système qui en sert des millions : répartiteurs de charge, caches, réplicas, files, partitionnement, retries et circuit breakers, plusieurs régions. Chaque brique arrive quand une vraie douleur l’appelle, et chacune a un prix. Chaque fiche dit quel problème une brique résout, la montre en code ou en configuration, et dit quand ne pas l’utiliser.'),
    aiNote: t('Written by Claude, to learn how systems are designed, beyond the jobs that design them.', 'Écrit par Claude pour apprendre comment on conçoit un système, au-delà des métiers qui le font.'),
    figs: { cards: t('notions', 'notions'), families: t('families', 'familles'), steps: t('steps from one server to millions of users', 'étapes d’un serveur à des millions d’utilisateurs') },
    journeyTitle: t('From one server to millions of users', 'D’un serveur à des millions d’utilisateurs'),
    mapTitle: t('From one machine to the whole world', 'D’une machine au monde entier'),
    mapIntro: t('Each scale brings its own problems and its own bricks. Each name leads to its card.', 'Chaque échelle apporte ses problèmes et ses briques. Chaque nom mène à sa fiche.'),
    catalogTitle: t('Every notion', 'Toutes les notions'),
    catalogIntro: t('One card per notion, by family: what it is, the problem it solves, an example in code or configuration, when to avoid it, and what it is linked to — here and on the Code architecture and Testing pages.', 'Une fiche par notion, par famille : ce que c’est, le problème qu’elle résout, un exemple en code ou en configuration, quand l’éviter, et ce à quoi elle est liée — ici et sur les pages Architecture du code et Tests.'),
    focus: t('The problem it solves', 'Le problème qu’elle résout'),
    avoid: t('When to avoid it', 'Quand l’éviter'),
    code: t('Example', 'Exemple'),
    inside: t('Key ideas', 'Les idées clés'),
    numbers: t('Landmarks', 'Repères'),
    links: t('Linked to', 'Liée à'),
    xref: t('Elsewhere in the Library', 'Ailleurs dans la Bibliothèque'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Notions at work', 'Notions en jeu'),
    openAll: t('Open every card', 'Ouvrir toutes les fiches'),
    closeAll: t('Close every card', 'Fermer toutes les fiches'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
    madeIntro: t('This page was generated by AI. Its text and its code examples were written by Claude (Anthropic), not by a systems architect. It is a guide for finding your way, not a reference: every system is a set of trade-offs, and the numbers here are orders of magnitude, not measurements.', 'Cette page a été générée par IA. Ses textes et ses exemples de code ont été écrits par Claude (Anthropic), pas par un architecte système. C’est un guide pour s’orienter, pas une référence : tout système est un ensemble de compromis, et les chiffres ici sont des ordres de grandeur, pas des mesures.'),
    why: t('The System design map describes the jobs that design systems, layer by layer, but it does not teach how to design one. The maker of this site wanted the companion of the Code architecture page, one scale up: how a system grows from one server to millions of users, and why each brick arrives when it does.', 'La carte System design décrit les métiers qui conçoivent des systèmes, couche par couche, mais n’apprend pas à en concevoir un. L’auteur de ce site a voulu le pendant de la page Architecture du code, une échelle au-dessus : comment un système grandit d’un serveur à des millions d’utilisateurs, et pourquoi chaque brique arrive au moment où elle arrive.'),
    how: [
      t('Claude Opus 5.5, in Claude Code, fixed the list of notions and their ids, and gave the agents the cards of the Code architecture and Testing pages so that the pages link to each other.', 'Claude Opus 5.5, dans Claude Code, a fixé la liste des notions et leurs identifiants, et a donné aux agents les fiches des pages Architecture du code et Tests pour que les pages se renvoient l’une à l’autre.'),
      t('Five agents wrote in parallel: four took families of notions, one the running story of a ticketing platform that grows from ten users to ten million.', 'Cinq agents ont écrit en parallèle : quatre avaient chacun des familles de notions, un le fil rouge d’une billetterie qui grandit de dix utilisateurs à dix millions.'),
      t('A check made sure every link, every step and every link to another page points to a card that exists; more agents translated the French into English.', 'Une vérification s’est assurée que chaque lien, chaque étape et chaque renvoi vers une autre page pointent vers une fiche existante ; d’autres agents ont traduit le français en anglais.'),
    ],
    limits: t('Those checks are about structure, not facts. Books, papers, numbers and code were not reviewed line by line by a person, and the examples are short on purpose: they show an idea, not production configuration.', 'Ces vérifications portent sur la structure, pas sur les faits. Livres, papiers, chiffres et code n’ont pas été relus ligne à ligne par une personne, et les exemples sont courts exprès : ils montrent une idée, pas une configuration de production.'),
  }
}

export const sysarchConfig: DocConfig = { page: 'system-architecture', prefix: 'card', families: FAMILIES, zones: ZONES, words: sysarchWords }
