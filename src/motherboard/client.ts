// The motherboard anatomy page in the browser: the doc page script and the figures.

import type { Lang } from '../i18n.ts'
import { initDoc } from '../doc/client.ts'
import { initFigures } from '../figures/figures.ts'
import '../figures/figures.css'

export const initMotherboard = async (lang: Lang) => {
  await initDoc(async () => (await import('./render.ts')).motherboardHtml(lang))
  initFigures(lang)
}
