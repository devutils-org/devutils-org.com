// The Basys 3 at build time: its drawn anatomy, its roadmap, then its parts.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { boardHtml } from '../boards/page.ts'
import { basysConfig } from './config.ts'
import { roadmap } from './roadmap.ts'
import figures from './figures.json' with { type: 'json' }

export const basysData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const basysHtml = (lang: Lang) => boardHtml('basys', basysConfig, basysData(lang), figures, roadmap, lang)
