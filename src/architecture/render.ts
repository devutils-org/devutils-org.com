// The code architecture page at build time: its running story and its notions, laid out as a manual.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { manualMain } from '../doc/manual.ts'
import { stackHtml } from '../stack/render.ts'
import { architectureConfig, architectureManual } from './config.ts'

export const architectureData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const architectureHtml = (lang: Lang) => stackHtml('architecture', lang, manualMain(architectureConfig, architectureData(lang), lang, architectureManual))
