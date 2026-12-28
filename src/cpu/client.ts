// The CPU anatomy page in the browser: the manual and its figures.

import type { Lang } from '../i18n.ts'
import { initAnatomy } from '../components/client.ts'

export const initCpu = (lang: Lang) => initAnatomy(lang, async () => (await import('./render.ts')).cpuHtml(lang))
