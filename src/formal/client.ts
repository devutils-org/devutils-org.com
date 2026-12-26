import type { Lang } from '../i18n.ts'
import { initFoundation } from '../foundations/client.ts'

export const initFormal = (lang: Lang) => initFoundation(lang, async () => (await import('./render.ts')).formalHtml(lang))
