// The motherboard anatomy page at build time: one start-up followed from the button to the signal of a PCI Express lane,
// the map of its parts and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { motherboardConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const motherboardData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const motherboardHtml = (lang: Lang) => anatomyHtml('motherboard', motherboardConfig, motherboardData(lang), figures, lang)
