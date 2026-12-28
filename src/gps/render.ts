// The GPS receiver anatomy page at build time: one signal followed from a satellite to the blue dot on a phone,
// with one card per part, laid out as a manual and an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { gpsConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const gpsData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const gpsHtml = (lang: Lang) => anatomyHtml('gps', gpsConfig, gpsData(lang), figures, lang)
