// The two links every page's footer carries, whatever writes the page: the
// privacy page, and "Cookie settings", which reopens the consent banner
// (public/consent.js) so a visitor can withdraw consent as easily as they gave
// it. scripts/analytics.ts fails the build when a page of dist/ lacks either.

import type { Lang } from './i18n.ts'

export const PRIVACY_ROUTE = { en: '/privacy/', fr: '/fr/privacy/' } satisfies Record<Lang, string>

export const legalWords = {
  en: { privacy: 'Privacy &amp; cookies', cookies: 'Cookie settings' },
  fr: { privacy: 'Confidentialité', cookies: 'Gérer les cookies' },
} satisfies Record<Lang, { privacy: string; cookies: string }>

// (the words are HTML) two <a>, siblings of the footer's other links, so they take the same style
export function legalLinks(lang: Lang = 'en') {
  const w = legalWords[lang]
  return `<a href="${PRIVACY_ROUTE[lang]}">${w.privacy}</a><a id="cookies" href="#cookies" data-consent-open>${w.cookies}</a>`
}
