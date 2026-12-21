// The AI view at build time: its data, read in both languages, through the lens renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { LensData } from '../lens/types.ts'
import { lensHtml } from '../lens/render.ts'
import { aiConfig } from './config.ts'

export { START } from './config.ts'
export const aiData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as LensData
export const aiHtml = (lang: Lang) => lensHtml(aiConfig(aiData(lang).nodes.length), aiData(lang), lang)
