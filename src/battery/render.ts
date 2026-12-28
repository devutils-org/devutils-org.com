// The battery anatomy page at build time: one lithium ion followed from the charger to the graphite and back,
// and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { batteryConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const batteryData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const batteryHtml = (lang: Lang) => anatomyHtml('battery', batteryConfig, batteryData(lang), figures, lang)
