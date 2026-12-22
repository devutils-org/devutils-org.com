// The infra view in the browser: its data, in the page's language only, drawn by the lens client.

import type { Lang } from '../i18n.ts'
import type { LensData } from '../lens/types.ts'
import { initLens } from '../lens/client.ts'
import { initFigures } from '../figures/figures.ts'
import '../figures/figures.css'
import { infraConfig } from './config.ts'

export async function initInfra(lang: Lang) {
  const data = ((lang === 'fr' ? await import('./data.fr.json') : await import('./data.en.json')).default) as unknown as LensData
  await initLens(infraConfig(data.nodes.length), lang, async () => data, async () => (await import('./render.ts')).infraHtml(lang))
  initFigures(lang)
}
