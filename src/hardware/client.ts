// The hardware view in the browser: the doc page script.

import type { Lang } from '../i18n.ts'
import { initDoc } from '../doc/client.ts'
import { initFigures } from '../figures/figures.ts'
import '../figures/figures.css'

export const initHardware = async (lang: Lang) => {
  await initDoc(async () => (await import('./render.ts')).hardwareHtml(lang))
  initFigures(lang)
}
