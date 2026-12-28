// The code architecture page in the browser: a manual.

import type { Lang } from '../i18n.ts'
import { initText } from '../doc/client.ts'

export const initArchitecture = (lang: Lang) => initText(lang, async () => (await import('./render.ts')).architectureHtml(lang))
