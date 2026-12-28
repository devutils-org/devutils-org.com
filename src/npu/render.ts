// The AI accelerator anatomy page at build time: one matrix multiplication followed from the board to a single multiplier,
// the map of its parts and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { npuConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const npuData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const npuHtml = (lang: Lang) => anatomyHtml('npu', npuConfig, npuData(lang), figures, lang)
