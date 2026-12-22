// A lens: the computing stack seen from one discipline (security, systems
// engineering…). Each lens has its data (src/<lens>/data.*.json: layers,
// nodes, specialties, questions) and a config (src/<lens>/config.ts: the kinds
// of node, their colours and every sentence of the page). src/lens/render.ts
// and src/lens/client.ts draw any lens the same way.

import type { Lang } from '../i18n.ts'
import type { Journey } from '../doc/types.ts'

export type T = readonly [en: string, fr: string]

export interface LensLayer {
  // a layer id of src/stack/layers.ts, rails included
  id: string
  // 0: the discipline barely acts here … 3: the heart of the trade
  level: number
  verdict: string
  disciplines: string[]
  // the two sides of the work on a layer (attack/defence, build/run…), keyed by the config's sides
  [side: string]: string | number | string[]
}

export interface LensNode {
  id: string
  label: string
  layer: string
  // one of the config's kinds
  type: string
  desc: string
  disc?: string[]
  // what to know before practising it: ids of other nodes
  deps?: string[]
  // nodes that answer this one (the defences of an attack, the techniques that fix a problem)
  counters?: string[]
  tools?: string[]
  // ids of cards of the Hardware view that show the part (src/hardware/data.*.json)
  hw?: string[]
  train?: string
  level?: number
  examples?: string
}

export interface Spec {
  id: string
  label: string
  pitch: string
  day: string
  mindset: string
  base: string[]
  from42: string
  projects42: string[]
  start: string[]
  platforms: string[]
  certs: string[]
  jobs: string[]
  market: string
  entry: number
  demand: number
  depth: number
  layers: string[]
  neighbors: string[]
  // another view of the library that covers this specialty in depth: its path, without /fr
  see?: string
}

export interface Guide {
  intro: string
  questions: { q: string; answers: { a: string; points: Record<string, number> }[] }[]
}

export interface LensData {
  layers: LensLayer[]
  nodes: LensNode[]
  specs: Spec[]
  guide: Guide
  // a running story whose steps name nodes (src/doc/types.ts)
  journey?: Journey
}

export interface Kind {
  key: string
  color: string
  // plural, singular
  en: readonly [string, string]
  fr: readonly [string, string]
}

export interface LensConfig {
  view: 'security' | 'systems' | 'sysdesign' | 'ux' | 'ai' | 'embedded' | 'infra'
  // localStorage key of the orientation answers
  storageKey: string
  // the node whose card the panel shows first
  startNode: string
  kinds: Kind[]
  // the two sides of the work on a layer, as stored in each layer
  sides: { key: string; label: T }[]
  // the panel's headings for counters: "countered by" and its reverse
  counters: readonly [by: T, against: T]
  // the discipline, for "Security: central"
  discipline: T
  // what the branches are called: specialties, directions…
  branches?: T
  // the graph's toggle: by specialty, by direction…
  byBranch?: T
  // every sentence of the page in one language
  words: (lang: Lang) => LensWords
}

export interface LensWords {
  title: string
  lede: string
  aiNote: string
  figs: { layers: string; core: string; nodes: string; prereqs: string; specs: string }
  graphTitle: string
  graphIntro: string
  graphCaption: string
  search: string
  layersTitle: string
  layersIntro: string
  specsIntro: string
  // the title of the journey, when the data has one
  journeyTitle?: string
  madeIntro: string
  why: string
  how: string[]
  limits: string
  prompts: { title: string; text: string; lang: Lang; translation?: string }[]
}
