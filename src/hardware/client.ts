// The hardware view in the browser: a manual whose chapters are drawings.

import type { Lang } from '../i18n.ts'
import { initAnatomy } from '../components/client.ts'

export const initHardware = (lang: Lang) => initAnatomy(lang, async () => (await import('./render.ts')).hardwareHtml(lang))
