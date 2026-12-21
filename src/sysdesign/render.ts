// The system design view at build time: its data, read in both languages, through the lens renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { LensData } from '../lens/types.ts'
import { lensHtml } from '../lens/render.ts'
import { sysdesignConfig } from './config.ts'

export { START } from './config.ts'
export const sysdesignData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as LensData
export const sysdesignHtml = (lang: Lang) => lensHtml(sysdesignConfig(sysdesignData(lang).nodes.length), sysdesignData(lang), lang)
