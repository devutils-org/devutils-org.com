// The security chip anatomy page in the browser: the manual and its figures.

import type { Lang } from '../i18n.ts'
import { initAnatomy } from '../components/client.ts'

export const initTpm = (lang: Lang) => initAnatomy(lang, async () => (await import('./render.ts')).tpmHtml(lang))
