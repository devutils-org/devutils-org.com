// The power supply anatomy page at build time: one mains cycle followed from the socket to a steady 12 V and one transistor,
// the map of its parts and one card per part, through the doc page renderer,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { psuConfig, psuWords } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'
import { componentOf, componentTrail, componentsFoot } from '../components/list.ts'

const KEY = 'library-hardware-psu'

export const psuData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export function psuHtml(lang: Lang) {
  const w = psuWords(lang)
  return stackHtml('psu', lang, { title: w.title, lede: w.lede, main: withFigures(docMain(psuConfig, psuData(lang), lang), figures, 'hardware/psu', 'bright') + componentsFoot(KEY, lang), trail: componentTrail(componentOf(KEY), lang) })
}
