// The system architecture page in the browser: a manual.

import type { Lang } from '../i18n.ts'
import { initText } from '../doc/client.ts'

export const initSysarch = (lang: Lang) => initText(lang, async () => (await import('./render.ts')).sysarchHtml(lang))
