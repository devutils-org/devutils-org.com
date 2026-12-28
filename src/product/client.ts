// The Product Owner page in the browser: a manual.

import type { Lang } from '../i18n.ts'
import { initText } from '../doc/client.ts'

export const initProduct = (lang: Lang) => initText(lang, async () => (await import('./render.ts')).productHtml(lang))
