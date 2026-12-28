// The CPU anatomy page at build time: one instruction followed from the socket to
// the transistor, the map of a processor and one card per part, through the doc
// page renderer, with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { cpuConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const cpuData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const cpuHtml = (lang: Lang) => anatomyHtml('cpu', cpuConfig, cpuData(lang), figures, lang)
