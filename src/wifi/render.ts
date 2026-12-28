// The Wi-Fi chip anatomy page at build time: one received frame followed from the antenna to the laptop's memory,
// the map of its parts and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { wifiConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const wifiData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const wifiHtml = (lang: Lang) => anatomyHtml('wifi', wifiConfig, wifiData(lang), figures, lang)
