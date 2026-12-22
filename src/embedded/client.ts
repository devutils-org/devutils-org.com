// The embedded view in the browser: its data, in the page's language only, drawn by the lens client.

import type { Lang } from '../i18n.ts'
import type { LensData } from '../lens/types.ts'
import { initLens } from '../lens/client.ts'
import { initFigures } from '../figures/figures.ts'
import '../figures/figures.css'
import { embeddedConfig } from './config.ts'

export async function initEmbedded(lang: Lang) {
  const data = ((lang === 'fr' ? await import('./data.fr.json') : await import('./data.en.json')).default) as unknown as LensData
  await initLens(embeddedConfig(data.nodes.length), lang, async () => data, async () => (await import('./render.ts')).embeddedHtml(lang))
  initFigures(lang)
}
