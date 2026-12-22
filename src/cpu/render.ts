// The CPU anatomy page at build time: one instruction followed from the socket to
// the transistor, the map of a processor and one card per part, through the doc
// page renderer, with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { cpuConfig, cpuWords } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'
import { COMPONENTS, componentTrail, componentsFoot } from '../components/list.ts'

export const cpuData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export function cpuHtml(lang: Lang) {
  const w = cpuWords(lang)
  return stackHtml('cpu', lang, { title: w.title, lede: w.lede, main: withFigures(docMain(cpuConfig, cpuData(lang), lang), figures, 'hardware/cpu', 'bright') + componentsFoot('library-hardware-cpu', lang), trail: componentTrail(COMPONENTS[0], lang) })
}
