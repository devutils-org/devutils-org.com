// The GPU anatomy page at build time: one draw call followed from the card down to the transistor,
// the map of its parts and one card per part, through the doc page renderer,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { gpuConfig, gpuWords } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'
import { componentOf, componentTrail, componentsFoot } from '../components/list.ts'

const KEY = 'library-hardware-gpu'

export const gpuData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export function gpuHtml(lang: Lang) {
  const w = gpuWords(lang)
  return stackHtml('gpu', lang, { title: w.title, lede: w.lede, main: withFigures(docMain(gpuConfig, gpuData(lang), lang), figures, 'hardware/gpu', 'bright') + componentsFoot(KEY, lang), trail: componentTrail(componentOf(KEY), lang) })
}
