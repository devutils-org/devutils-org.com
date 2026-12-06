import type { Lang } from './i18n.ts'
import { toolCardsHtml } from './tool-cards.ts'

// The home page's tools: the catalog's cards, each turning over to the
// situation it answers (src/situations.ts). Pre-rendered by the build.
export function homeHtml(lang: Lang = 'en') {
  return { 'tool-grid': toolCardsHtml(lang, { flip: true }) }
}
