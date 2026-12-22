// The hardware view at build time: the journey of one request, the anatomy of
// a computer and one card per component, through the doc page renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { hardwareConfig, hardwareWords } from './config.ts'

export const hardwareData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const hardwareMain = (lang: Lang) => docMain(hardwareConfig, hardwareData(lang), lang)
export function hardwareHtml(lang: Lang) {
  const w = hardwareWords(lang)
  return stackHtml('hardware', lang, { title: w.title, lede: w.lede, main: hardwareMain(lang) })
}
