// The power supply anatomy page in the browser: the doc page script and the figures.

import type { Lang } from '../i18n.ts'
import { initDoc } from '../doc/client.ts'
import { initFigures } from '../figures/figures.ts'
import '../figures/figures.css'

export const initPsu = async (lang: Lang) => {
  await initDoc(async () => (await import('./render.ts')).psuHtml(lang))
  initFigures(lang)
}
