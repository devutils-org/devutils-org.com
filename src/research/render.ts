// The research-methodology page at build time (src/foundations/page.ts).

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { foundationHtml } from '../foundations/page.ts'
import { researchConfig } from './config.ts'

export const researchData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const researchHtml = (lang: Lang) => foundationHtml('research', researchConfig, researchData(lang), lang)
