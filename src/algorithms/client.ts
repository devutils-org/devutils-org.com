import type { Lang } from '../i18n.ts'
import { initFoundation } from '../foundations/client.ts'

export const initAlgorithms = (lang: Lang) => initFoundation(lang, async () => (await import('./render.ts')).algorithmsHtml(lang))
