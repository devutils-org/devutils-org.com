// The security chip anatomy page at build time: one disk key followed from the power button to the unlocked drive,
// and one card per part, laid out as a manual,
// with an isometric figure under each zoom level.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { anatomyHtml } from '../components/page.ts'
import { tpmConfig } from './config.ts'
import figures from './figures.json' with { type: 'json' }

export const tpmData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const tpmHtml = (lang: Lang) => anatomyHtml('tpm', tpmConfig, tpmData(lang), figures, lang)
