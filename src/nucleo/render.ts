// The NUCLEO-F401RE at build time: its drawn anatomy, its roadmap, then its parts.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { boardHtml } from '../boards/page.ts'
import { nucleoConfig } from './config.ts'
import { roadmap } from './roadmap.ts'
import figures from './figures.json' with { type: 'json' }

export const nucleoData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const nucleoHtml = (lang: Lang) => boardHtml('nucleo', nucleoConfig, nucleoData(lang), figures, roadmap, lang)
