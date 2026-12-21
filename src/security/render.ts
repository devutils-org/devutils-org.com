// The security view at build time: its data, read in both languages, through the lens renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { LensData } from '../lens/types.ts'
import { lensHtml } from '../lens/render.ts'
import { securityConfig } from './config.ts'

export const securityData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as LensData
export const securityHtml = (lang: Lang) => lensHtml(securityConfig(securityData(lang).nodes.length), securityData(lang), lang)
