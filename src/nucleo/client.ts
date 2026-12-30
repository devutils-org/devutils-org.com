// The NUCLEO-F401RE in the browser: the manual and its figures.

import type { Lang } from '../i18n.ts'
import { initAnatomy } from '../components/client.ts'

export const initNucleo = (lang: Lang) => initAnatomy(lang, async () => (await import('./render.ts')).nucleoHtml(lang))
