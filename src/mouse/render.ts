// The mouse anatomy page at build time: one 5 mm movement followed from the desk to the pointer on the screen,
// and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { mouseConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const mouseData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const mouseHtml = (lang: Lang) => anatomyHtml('mouse', mouseConfig, mouseData(lang), figures, lang)
