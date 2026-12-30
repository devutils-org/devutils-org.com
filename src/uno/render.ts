// The Arduino Uno R3 at build time: its drawn anatomy, its roadmap, then its parts.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { boardHtml } from '../boards/page.ts'
import { unoConfig } from './config.ts'
import { roadmap } from './roadmap.ts'
import figures from './figures.json' with { type: 'json' }

export const unoData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const unoHtml = (lang: Lang) => boardHtml('uno', unoConfig, unoData(lang), figures, roadmap, lang)
