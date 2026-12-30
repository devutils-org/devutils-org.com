// The page of a development board at build time: one thing followed level by level
// with a drawing at each, the roadmap, then one article per part.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocData } from '../doc/types.ts'
import type { DocPage } from '../doc/render.ts'
import { manualMain } from '../doc/manual.ts'
import { anatomyManual } from '../components/page.ts'
import { withFigures, type Manifest } from '../figures/insert.ts'
import { stackHtml, type View } from '../stack/render.ts'
import { roadmapItems, type Roadmap } from './roadmap.ts'

export const boardHtml = (view: View, cfg: DocConfig, data: DocData, figures: Manifest, roadmap: Roadmap, lang: Lang) =>
  stackHtml(view, lang, withFigures(manualMain(cfg, data, lang, { ...anatomyManual(cfg), before: { name: ['The roadmap, step by step', 'La roadmap, pas à pas'], items: roadmapItems(cfg.page as DocPage, roadmap) } }), figures, cfg.page, 'bright'))
