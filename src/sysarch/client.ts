// The system architecture page in the browser: the doc page script.

import type { Lang } from '../i18n.ts'
import { initDoc } from '../doc/client.ts'

export const initSysarch = (lang: Lang) => initDoc(async () => (await import('./render.ts')).sysarchHtml(lang))
