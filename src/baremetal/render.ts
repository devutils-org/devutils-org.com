// The bare-metal basics at build time: a blinking LED followed from the idea to the
// light, then one article per notion.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { manualMain } from '../doc/manual.ts'
import { stackHtml } from '../stack/render.ts'
import { baremetalConfig } from './config.ts'

export const baremetalData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData
export const baremetalHtml = (lang: Lang) => stackHtml('baremetal', lang, manualMain(baremetalConfig, baremetalData(lang), lang, {
  story: ['The running example', 'L’exemple suivi'],
  items: ['notions', 'notions'],
  parts: [
    ['how', ['The idea', 'L’idée']],
    ['ideas', ['Step by step', 'Pas à pas']],
    ['worked', ['A worked example', 'Un exemple détaillé']],
    ['example', ['In code', 'En code']],
    ['problem', ['On a board', 'Sur une carte']],
    ['landmarks', ['Orders of magnitude', 'Ordres de grandeur']],
    ['limits', ['Limits', 'Limites']],
    ['belief', ['Common mistake', 'Erreur fréquente']],
    ['exercises', ['Exercises', 'Exercices']],
    ['practice', ['In real life', 'En vrai']],
    ['related', ['Linked to', 'Lié à']],
    ['sources', ['Sources', 'Sources']],
    ['further', ['Further reading', 'Pour aller plus loin']],
  ],
}))
