// The power supply anatomy page in the browser: the manual and its figures.

import type { Lang } from '../i18n.ts'
import { initAnatomy } from '../components/client.ts'

export const initPsu = (lang: Lang) => initAnatomy(lang, async () => (await import('./render.ts')).psuHtml(lang))
