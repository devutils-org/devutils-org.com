// The mathematics page at build time (src/foundations/page.ts).

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { foundationHtml } from '../foundations/page.ts'
import { mathematicsConfig } from './config.ts'

export const mathematicsData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const mathematicsHtml = (lang: Lang) => foundationHtml('mathematics', mathematicsConfig, mathematicsData(lang), lang)
