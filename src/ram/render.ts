// The RAM anatomy page at build time: one read followed from the module down to the cell,
// the map of its parts and one card per part, through the doc page renderer,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { ramConfig, ramWords } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'
import { componentOf, componentTrail, componentsFoot } from '../components/list.ts'

const KEY = 'library-hardware-ram'

export const ramData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export function ramHtml(lang: Lang) {
  const w = ramWords(lang)
  return stackHtml('ram', lang, { title: w.title, lede: w.lede, main: withFigures(docMain(ramConfig, ramData(lang), lang), figures, 'hardware/ram', 'bright') + componentsFoot(KEY, lang), trail: componentTrail(componentOf(KEY), lang) })
}
