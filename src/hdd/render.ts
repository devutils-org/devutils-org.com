// The hard drive anatomy page at build time: one random read followed from the request to the magnetic grains,
// and one card per part, laid out as a manual, with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { hddConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const hddData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const hddHtml = (lang: Lang) => anatomyHtml('hdd', hddConfig, hddData(lang), figures, lang)
