// The hardware view at build time: the journey of one request, the anatomy of
// a computer and one article per component, laid out as a manual.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { manualMain } from '../doc/manual.ts'
import { stackHtml } from '../stack/render.ts'
import { hardwareConfig, hardwareManual } from './config.ts'
import figures from './figures.json' with { type: 'json' }
import { withFigures } from '../figures/insert.ts'

export const hardwareData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
// each phase of the journey gets its figure, beside its steps
export const hardwareHtml = (lang: Lang) => stackHtml('hardware', lang, withFigures(manualMain(hardwareConfig, hardwareData(lang), lang, hardwareManual), figures, 'hardware', 'bright'))
