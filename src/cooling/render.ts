// The cooler anatomy page at build time: one joule of heat followed from the transistor to the air of the room,
// and one card per part, laid out as a manual, with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { coolingConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const coolingData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const coolingHtml = (lang: Lang) => anatomyHtml('cooling', coolingConfig, coolingData(lang), figures, lang)
