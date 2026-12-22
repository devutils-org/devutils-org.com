// The architecture page at build time: its cards and running story, through the doc page renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { architectureConfig, architectureWords } from './config.ts'

export const architectureData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export function architectureHtml(lang: Lang) {
  const w = architectureWords(lang)
  return stackHtml('architecture', lang, { title: w.title, lede: w.lede, main: docMain(architectureConfig, architectureData(lang), lang) })
}
