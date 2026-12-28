// The sound card anatomy page at build time: one note followed from the computer's memory to the ear,
// and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { audioConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const audioData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const audioHtml = (lang: Lang) => anatomyHtml('audio', audioConfig, audioData(lang), figures, lang)
