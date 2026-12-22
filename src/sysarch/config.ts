// The system architecture page: how an application that fits on one machine
// becomes a system that serves millions of users. Its families, the map of
// scales and every sentence of the page; the cards and the running story are
// in data.*.json.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'method', color: '#e6fbff', name: ['Method', 'Méthode'], line: ['How to think about a system before drawing it.', 'Comment penser un système avant de le dessiner.'] },
  { id: 'blocks', color: '#82e9ff', name: ['Building blocks', 'Les briques'], line: ['The pieces every large system is made of.', 'Les pièces dont tout grand système est fait.'] },
  { id: 'data', color: '#f2c46d', name: ['Data at scale', 'Les données à l’échelle'], line: ['Storing, copying and splitting data without losing it.', 'Stocker, copier et découper les données sans les perdre.'] },
  { id: 'communication', color: '#a9abff', name: ['Communication', 'Communication'], line: ['How the pieces talk to each other.', 'Comment les pièces se parlent.'] },
  { id: 'reliability', color: '#ff8fab', name: ['Reliability', 'Fiabilité'], line: ['Staying up when parts of the system fail.', 'Tenir debout quand des morceaux tombent.'] },
  { id: 'styles', color: '#5fe0b5', name: ['System styles', 'Styles de systèmes'], line: ['The overall shape of a system, and when each one fits.', 'La forme d’ensemble d’un système, et quand chacune convient.'] },
  { id: 'cases', color: '#d0a8ff', name: ['Case studies', 'Études de cas'], line: ['Classic systems, designed from scratch.', 'Des systèmes classiques, conçus de zéro.'] },
]

export function sysarchWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('System architecture, from one server to millions of users.', 'L’architecture système, d’un serveur à des millions d’utilisateurs.'),
    lede: t('How an application that fits on one machine becomes a system that serves millions: load balancers, caches, replicas, queues, sharding, retries and circuit breakers, several regions. Each brick arrives when a real pain calls for it, and each one has a price. Each card says what problem a brick solves, shows it in code or configuration, and says when not to use it.', 'Comment une application qui tient sur une machine devient un système qui en sert des millions : répartiteurs de charge, caches, réplicas, files, partitionnement, retries et circuit breakers, plusieurs régions. Chaque brique arrive quand une vraie douleur l’appelle, et chacune a un prix. Chaque fiche dit quel problème une brique résout, la montre en code ou en configuration, et dit quand ne pas l’utiliser.'),
    journeyTitle: t('From one server to millions of users', 'D’un serveur à des millions d’utilisateurs'),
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
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}

export const sysarchConfig: DocConfig = { page: 'system-architecture', prefix: 'card', families: FAMILIES, words: sysarchWords }
