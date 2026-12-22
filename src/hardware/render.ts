// The hardware view at build time: the journey of one request, the anatomy of
// a computer and one card per component, through the doc page renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { hardwareConfig, hardwareWords } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'
import { componentsBand } from '../components/list.ts'

export const hardwareData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
// each phase of the journey gets its figure, right under its title
export const hardwareMain = (lang: Lang) => withFigures(docMain(hardwareConfig, hardwareData(lang), lang), figures, 'hardware', 'bright') + componentsBand(lang)
export function hardwareHtml(lang: Lang) {
  const w = hardwareWords(lang)
  return stackHtml('hardware', lang, { title: w.title, lede: w.lede, main: hardwareMain(lang) })
}
