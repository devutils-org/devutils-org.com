// The AI accelerator anatomy page at build time: one matrix multiplication followed from the board to a single multiplier,
// the map of its parts and one card per part, through the doc page renderer,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { touchConfig, touchWords } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'
import { componentOf, componentTrail, componentsFoot } from '../components/list.ts'

const KEY = 'library-hardware-touch'

export const touchData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export function touchHtml(lang: Lang) {
  const w = touchWords(lang)
  return stackHtml('touch', lang, { title: w.title, lede: w.lede, main: withFigures(docMain(touchConfig, touchData(lang), lang), figures, 'hardware/touch', 'bright') + componentsFoot(KEY, lang), trail: componentTrail(componentOf(KEY), lang) })
}
