// A documentation page of the library (Hardware, Code architecture, Testing):
// one folding card per notion, grouped by family, and a running story whose steps
// point at the cards. The data is
// in src/<page>/data.*.json; the words and families in src/<page>/config.ts.

import type { Lang } from '../i18n.ts'

export type T = readonly [en: string, fr: string]

export interface Code {
  caption: string
  text: string
}

export interface Card {
  id: string
  family: string
  name: string
  // one sentence for someone who knows nothing about it
  line: string
  what: string[]
  // the highlighted box: its part in a request, the problem it solves, what it catches
  focus: string
  // when not to use it, its limits
  avoid?: string
  code?: Code
  inside: string[]
  // landmarks, always approximate: orders of magnitude, origin, tools
  numbers: { k: string; v: string }[]
  // other cards of the page
  links: string[]
  // cards of other doc pages, as "page:id"
  xref?: string[]
  // layers of src/stack/layers.ts
  layers: string[]
  examples: string[]
  myth?: string
  further: string[]
  // a library page that draws this part from the inside, as its path under /library/ (hardware/cpu)
  anatomy?: string
}

export interface Step {
  id: string
  phase: string
  title: string
  // a short label: a duration, a size, who acts
  tag: string
  body: string
  code?: Code
  // ids of cards of the page (or of nodes, in a lens)
  cards: string[]
  layers: string[]
}

export interface Journey {
  scenario: string
  phases: { id: string; name: string }[]
  steps: Step[]
  takeaways: string[]
}

export interface DocData {
  cards: Card[]
  journey: Journey
}

export interface Family {
  id: string
  color: string
  name: T
  line: T
}

export interface DocWords {
  title: string
  lede: string
  journeyTitle: string
  catalogTitle: string
  catalogIntro: string
  focus: string
  avoid: string
  code: string
  inside: string
  numbers: string
  links: string
  xref: string
  layers: string
  examples: string
  myth: string
  further: string
  chips: string
  takeaways: string
}

export interface DocConfig {
  // the library page key of src/pages.ts and its path
  page: 'hardware' | 'architecture' | 'testing' | 'performance' | 'system-architecture' | 'product-owner' | 'hardware/cpu' | 'hardware/ram' | 'hardware/ssd' | 'hardware/nic' | 'hardware/gpu' | 'hardware/motherboard' | 'hardware/display' | 'hardware/psu' | 'hardware/wifi' | 'hardware/keyboard' | 'hardware/npu' | 'hardware/audio' | 'hardware/mouse' | 'hardware/hdd' | 'hardware/cooling' | 'hardware/tpm' | 'hardware/camera' | 'hardware/usb' | 'hardware/battery' | 'hardware/touch' | 'hardware/gps'
  // the anchor prefix of a card: #<prefix>-<id>
  prefix: string
  families: Family[]
  // the small label beside a card's name in the list, by card id
  labels?: Record<string, string>
  words: (lang: Lang) => DocWords
}
