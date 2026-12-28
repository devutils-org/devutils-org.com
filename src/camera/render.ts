// The camera anatomy page at build time: a few photons followed from a cheek to one pixel of the finished picture,
// one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { cameraConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const cameraData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const cameraHtml = (lang: Lang) => anatomyHtml('camera', cameraConfig, cameraData(lang), figures, lang)
