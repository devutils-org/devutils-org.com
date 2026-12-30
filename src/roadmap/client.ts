// Where to start in the scientific foundations, in the browser: a page to read in one go.

import type { Lang } from '../i18n.ts'
import { initText } from '../doc/client.ts'

export const initRoadmap = (lang: Lang) => initText(lang, async () => (await import('./render.ts')).roadmapHtml(lang))
