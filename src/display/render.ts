// The display anatomy page at build time: one pixel followed from the video cable to the light leaving the panel,
// the map of its parts and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { displayConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const displayData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const displayHtml = (lang: Lang) => anatomyHtml('display', displayConfig, displayData(lang), figures, lang)
