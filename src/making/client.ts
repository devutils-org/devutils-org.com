// The page on how the library is made, in the browser: a page to read in one go.

import type { Lang } from '../i18n.ts'
import { initText } from '../doc/client.ts'

export const initMaking = (lang: Lang) => initText(lang, async () => (await import('./render.ts')).makingHtml(lang))
