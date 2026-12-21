// The security map's data: the layers of the stack seen from security, the
// attacks, flaws, defences, practices and prerequisites on each, and the
// specialties. Written by AI agents (see the page's "How this page was made"),
// in French, then translated; both files share every id.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'

export type NodeType = 'attaque' | 'faille' | 'defense' | 'pratique' | 'concept'

export interface SecLayer {
  // a layer id of src/stack/layers.ts; cryptography is the "security" rail
  id: string
  // 0: security barely acts here … 3: the heart of the trade
  level: number
  verdict: string
  attack: string
  defense: string
  disciplines: string[]
}

export interface SecNode {
  id: string
  label: string
  layer: string
  type: NodeType
  desc: string
  disc?: string[]
  // what to know before practising it: ids of other nodes
  deps?: string[]
  // for an attack or a flaw, the defences that counter it
  counters?: string[]
  tools?: string[]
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
}

export interface Guide {
  intro: string
  questions: { q: string; answers: { a: string; points: Record<string, number> }[] }[]
}

export interface SecData {
  layers: SecLayer[]
  nodes: SecNode[]
  specs: Spec[]
  guide: Guide
}

export const securityData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as SecData
