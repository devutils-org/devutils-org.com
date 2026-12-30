// The bare-metal basics in the browser: the manual, and a button to copy each program.

import type { Lang } from '../i18n.ts'
import { initFoundation } from '../foundations/client.ts'

export const initBaremetal = (lang: Lang) => initFoundation(lang, async () => (await import('./render.ts')).baremetalHtml(lang))
