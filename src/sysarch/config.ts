// The system architecture page: how an application that fits on one machine
// becomes a system that serves millions of users. Its families, the map of
// scales and every sentence of the page; the cards and the running story are
// in data.*.json.

import type { Lang } from '../i18n.ts'
import type { Manual } from '../doc/manual.ts'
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
    lede: t('Load balancer, cache, replicas, queues, sharding: each piece lifts one limit and brings one cost. For each, the problem it solves, how it works, an example, and when to do without it.', 'Répartiteur de charge, cache, réplicas, files, partitionnement : chaque brique lève une limite et apporte un coût. Pour chacune, le problème qu’elle résout, son fonctionnement, un exemple et les cas où s’en passer.'),
    journeyTitle: t('From one server to millions of users', 'D’un serveur à des millions d’utilisateurs'),
  }
}

export const sysarchManual: Manual = {
  story: ['The story of a ticketing site', 'L’histoire d’une billetterie'],
  storyTitle: ['A ticketing site that grows', 'Une billetterie qui grandit'],
  items: ['notions', 'notions'],
  parts: [
    ['problem', ['The problem', 'Le problème']],
    ['how', ['How it works', 'Fonctionnement']],
    ['example', ['Example', 'Exemple']],
    ['ideas', ['Key points', 'L’essentiel']],
    ['limits', ['Limits', 'Limites']],
    ['belief', ['Common belief', 'Idée reçue']],
    ['practice', ['In practice', 'Dans la pratique']],
    ['landmarks', ['Landmarks', 'Repères']],
    ['related', ['Related notions', 'Notions liées']],
    ['further', ['Further reading', 'Pour aller plus loin']],
  ],
}

export const sysarchConfig: DocConfig = { page: 'system-architecture', prefix: 'card', families: FAMILIES, words: sysarchWords }
