// The touchscreen anatomy page at build time: one tap followed from the fingertip to the button that reacts,
// and one card per part, laid out as a manual, with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { touchConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const touchData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const touchHtml = (lang: Lang) => anatomyHtml('touch', touchConfig, touchData(lang), figures, lang)
