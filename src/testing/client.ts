// The testing page in the browser: a manual.

import type { Lang } from '../i18n.ts'
import { initText } from '../doc/client.ts'

export const initTesting = (lang: Lang) => initText(lang, async () => (await import('./render.ts')).testingHtml(lang))
