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

export const hardwareData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
// each phase of the journey gets its figure, right under its title (src/hardware/figures.ts fills it)
const withFigures = (main: string) =>
  Object.entries(figures as Record<string, { file: string; width: number; height: number }>).reduce((out, [phase, f]) => {
    const at = out.indexOf(`id="phase-${phase}"`)
    const end = at < 0 ? -1 : out.indexOf('</h3>', at)
    if (end < 0) return out
    const slot = `<div class="hwf" data-file="${f.file}"><div class="hwf-hold" style="--ar:${f.width} / ${f.height + 110}"></div></div>`
    return out.slice(0, end + 5) + slot + out.slice(end + 5)
  }, main)
export const hardwareMain = (lang: Lang) => withFigures(docMain(hardwareConfig, hardwareData(lang), lang))
export function hardwareHtml(lang: Lang) {
  const w = hardwareWords(lang)
  return stackHtml('hardware', lang, { title: w.title, lede: w.lede, main: hardwareMain(lang) })
}
