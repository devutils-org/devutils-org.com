// The embedded view at build time: its data, read in both languages, through the lens renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { LensData } from '../lens/types.ts'
import { lensMain } from '../lens/render.ts'
import { stackHtml } from '../stack/render.ts'
import { withFigures } from '../figures/insert.ts'
import figures from './figures.json' with { type: 'json' }
import { embeddedConfig } from './config.ts'

export { START } from './config.ts'
export const embeddedData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as LensData
// each phase of the journey gets its figure, beside its steps (scripts/figures/embedded)
export const embeddedHtml = (lang: Lang) => stackHtml('embedded', lang, withFigures(lensMain(embeddedConfig, embeddedData(lang), lang, true), figures, 'embedded', 'bright'))
