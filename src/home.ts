import type { Lang } from './i18n.ts'
import { toolCardsHtml } from './tool-cards.ts'

// The home page's tools: one card per tool. Pre-rendered by the build.
export function homeHtml(lang: Lang = 'en') {
  return { 'tool-grid': toolCardsHtml(lang) }
}
