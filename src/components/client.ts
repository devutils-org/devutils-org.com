// A manual whose chapters are drawings, in the browser: the anatomy of a
// component, and the Hardware page.

import type { Lang } from '../i18n.ts'
import { initDoc } from '../doc/client.ts'
import { initManual } from '../doc/manual-client.ts'
import { initFigures } from '../figures/figures.ts'
import '../figures/figures.css'

export async function initAnatomy(lang: Lang, fill: () => Promise<Record<string, string>>) {
  await initDoc(fill)
  initFigures(lang, initManual(lang))
}
