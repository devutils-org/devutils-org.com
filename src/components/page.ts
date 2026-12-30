// The anatomy page of a component at build time: one thing followed level by
// level, a drawing at each level, then one article per part, in the Library's
// frame. The 21 pages share this; each gives its data and its drawings.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocData } from '../doc/types.ts'
import { manualMain, type Manual } from '../doc/manual.ts'
import { withFigures, type Manifest } from '../figures/insert.ts'
import { stackHtml, type View } from '../stack/render.ts'
import { componentsBeside } from './contents.ts'
import { COMPONENTS } from './list.ts'

export const anatomyManual = (cfg: DocConfig): Manual => ({
  story: ['Level by level', 'Niveau par niveau'],
  items: ['parts and ideas', 'pièces et idées'],
  drawn: true,
  label: ['In short', 'En bref'],
  extra: COMPONENTS.some((c) => c.url === cfg.page) ? componentsBeside(cfg.page) : undefined,
  parts: [
    ['how', ['How it works', 'Fonctionnement']],
    ['role', [cfg.words('en').focus!, cfg.words('fr').focus!]],
    ['ideas', ['Inside', 'Ce qu’il y a dedans']],
    ['landmarks', ['Orders of magnitude', 'Ordres de grandeur']],
    ['limits', ['Limits', 'Limites']],
    ['belief', ['Common belief', 'Idée reçue']],
    ['practice', ['In practice', 'Dans la pratique']],
    ['related', ['Linked to', 'Relié à']],
    ['further', ['Further reading', 'Pour aller plus loin']],
  ],
})

export const anatomyHtml = (view: View, cfg: DocConfig, data: DocData, figures: Manifest, lang: Lang) =>
  stackHtml(view, lang, withFigures(manualMain(cfg, data, lang, anatomyManual(cfg)), figures, cfg.page, 'bright'))
