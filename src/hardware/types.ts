// The hardware view's data (src/hardware/data.*.json): one card per
// component, grouped by family, and the journey of one ordinary request
// through all of them.

export type Family = 'compute' | 'memory' | 'storage' | 'board' | 'network' | 'power' | 'firmware' | 'peripherals' | 'datacenter' | 'embedded'

export interface Card {
  id: string
  family: Family
  name: string
  // one sentence for someone who knows nothing about it
  line: string
  what: string[]
  // its part when someone opens a web page
  inRequest: string
  inside: string[]
  // orders of magnitude, always approximate
  numbers: { k: string; v: string }[]
  // other cards it is wired to
  links: string[]
  // layers of src/stack/layers.ts
  layers: string[]
  examples: string[]
  myth?: string
  further: string[]
}

export interface Step {
  id: string
  phase: string
  title: string
  time: string
  body: string
  hw: string[]
  layers: string[]
}

export interface Journey {
  scenario: string
  phases: { id: string; name: string }[]
  steps: Step[]
  takeaways: string[]
}

export interface HardwareData {
  cards: Card[]
  journey: Journey
}
