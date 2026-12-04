import type { Lang } from './i18n.ts'
import { LIBRARY_PUBLISHED } from './features.ts'
export type SiteSection = 'tools' | 'library' | 'contributions' | 'blog' | 'about'
export function siteSection(key: string): SiteSection | undefined {
  if(key === 'main') return undefined
  if(key.startsWith('blog')) return 'blog'
  if(key.startsWith('contributions')) return 'contributions'
  if(key === 'about' || key === 'design') return 'about'
  return 'tools'
}
export function globalNavigation(lang: Lang='en', active?:SiteSection) {
  const prefix=lang==='fr'?'/fr':''
  const links=[['tools','tools','Tools','Outils'],['library','library','Library','Bibliothèque'],['contributions','contributions','Contributions','Contributions'],['blog','blog','Blog','Blog'],['about','about','About','À propos']] as const
  const shown=links.filter(([key])=>key!=='library'||LIBRARY_PUBLISHED)
  return `<nav class="site-links" aria-label="${lang==='fr'?'Navigation principale':'Main navigation'}">${shown.map(([key,path,en,fr])=>`<a href="${prefix}/${path}/"${key===active?' aria-current="true"':''}>${lang==='fr'?fr:en}</a>`).join('')}</nav>`
}
