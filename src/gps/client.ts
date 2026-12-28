// The GPS receiver anatomy page in the browser: the manual and its figures.

import type { Lang } from '../i18n.ts'
import { initAnatomy } from '../components/client.ts'

export const initGps = (lang: Lang) => initAnatomy(lang, async () => (await import('./render.ts')).gpsHtml(lang))
