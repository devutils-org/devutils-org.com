// The motherboard anatomy page at build time: one start-up followed from the button to the signal of a PCI Express lane,
// the map of its parts and one card per part, through the doc page renderer,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { motherboardConfig, motherboardWords } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'
import { componentOf, componentTrail, componentsFoot } from '../components/list.ts'

const KEY = 'library-hardware-motherboard'

export const motherboardData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export function motherboardHtml(lang: Lang) {
  const w = motherboardWords(lang)
  return stackHtml('motherboard', lang, { title: w.title, lede: w.lede, main: withFigures(docMain(motherboardConfig, motherboardData(lang), lang), figures, 'hardware/motherboard', 'bright') + componentsFoot(KEY, lang), trail: componentTrail(componentOf(KEY), lang) })
}
