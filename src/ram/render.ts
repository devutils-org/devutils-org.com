// The RAM anatomy page at build time: one read followed from the module down to the cell,
// the map of its parts and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { ramConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const ramData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const ramHtml = (lang: Lang) => anatomyHtml('ram', ramConfig, ramData(lang), figures, lang)
