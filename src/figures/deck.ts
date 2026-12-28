// What leads from one drawing of a page to the next. The manual provides it
// (src/doc/manual-client.ts) and the figures use it (src/figures/figures.ts).

export interface Player { count: number; show: (step: number) => void }

export interface Deck {
  // a figure is ready to be driven
  join: (slot: HTMLElement, player: Player) => void
  // the reader goes past the first (-1) or the last (1) step of a figure
  // reveal: come back up to the section's drawing if the page has left it
  past: (slot: HTMLElement, way: -1 | 1, reveal?: boolean) => void
  // is there a section on that side?
  has: (slot: HTMLElement, way: -1 | 1) => boolean
  name: (slot: HTMLElement, way: -1 | 1) => string | undefined
}
