import type { Lang } from '../i18n.ts'
import { initFoundation } from '../foundations/client.ts'

export const initMathematics = (lang: Lang) => initFoundation(lang, async () => (await import('./render.ts')).mathematicsHtml(lang))
