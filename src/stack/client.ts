// The library in the browser: the site's navigation, the layer being read
// marked in the map's diagram, the history's layer filter and the figures'
// search. Everything reads without it.

import { initPage } from '../page.ts'
import { stackHtml, type View } from './render.ts'
import type { Lang } from '../i18n.ts'

export function initStack() {
  const body = document.body
  const view = body.dataset.view as View
  const lang = (document.documentElement.lang === 'fr' ? 'fr' : 'en') as Lang
  // the dev server serves the empty frame; the build fills it beforehand
  if (view === 'making') {
    void import('../making/client.ts').then((m) => m.initMaking(lang))
    return
  }
  if (view === 'security') {
    // its own module and data, loaded on this view only
    void import('../security/client.ts').then((m) => m.initSecurity(lang))
    return
  }
  if (view === 'systems') {
    void import('../systems/client.ts').then((m) => m.initSystems(lang))
    return
  }
  if (view === 'sysdesign') {
    void import('../sysdesign/client.ts').then((m) => m.initSysdesign(lang))
    return
  }
  if (view === 'ux') {
    void import('../ux/client.ts').then((m) => m.initUx(lang))
    return
  }
  if (view === 'hardware') {
    void import('../hardware/client.ts').then((m) => m.initHardware(lang))
    return
  }
  if (view === 'infra') {
    void import('../infra/client.ts').then((m) => m.initInfra(lang))
    return
  }
  if (view === 'architecture') {
    void import('../architecture/client.ts').then((m) => m.initArchitecture(lang))
    return
  }
  if (view === 'cpu') {
    void import('../cpu/client.ts').then((m) => m.initCpu(lang))
    return
  }
  if (view === 'ram') {
    void import('../ram/client.ts').then((m) => m.initRam(lang))
    return
  }
  if (view === 'ssd') {
    void import('../ssd/client.ts').then((m) => m.initSsd(lang))
    return
  }
  if (view === 'nic') {
    void import('../nic/client.ts').then((m) => m.initNic(lang))
    return
  }
  if (view === 'gpu') {
    void import('../gpu/client.ts').then((m) => m.initGpu(lang))
    return
  }
  if (view === 'motherboard') {
    void import('../motherboard/client.ts').then((m) => m.initMotherboard(lang))
    return
  }
  if (view === 'display') {
    void import('../display/client.ts').then((m) => m.initDisplay(lang))
    return
  }
  if (view === 'psu') {
    void import('../psu/client.ts').then((m) => m.initPsu(lang))
    return
  }
  if (view === 'wifi') {
    void import('../wifi/client.ts').then((m) => m.initWifi(lang))
    return
  }
  if (view === 'keyboard') {
    void import('../keyboard/client.ts').then((m) => m.initKeyboard(lang))
    return
  }
  if (view === 'npu') {
    void import('../npu/client.ts').then((m) => m.initNpu(lang))
    return
  }
  if (view === 'sysarch') {
    void import('../sysarch/client.ts').then((m) => m.initSysarch(lang))
    return
  }
  if (view === 'testing') {
    void import('../testing/client.ts').then((m) => m.initTesting(lang))
    return
  }
  if (view === 'embedded') {
    void import('../embedded/client.ts').then((m) => m.initEmbedded(lang))
    return
  }
  if (view === 'ai') {
    void import('../ai/client.ts').then((m) => m.initAi(lang))
    return
  }
  if (!document.querySelector('#main')?.firstElementChild) {
    for (const [id, markup] of Object.entries(stackHtml(view, lang))) document.getElementById(id)!.innerHTML = markup
  }
  initPage({ scenes: {}, three: false })
  if (view === 'map') markLayer()
  if (view === 'history') filterHistory()
  if (view === 'figures') searchFigures()
}

// the slab of the layer under the reading line
function markLayer() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.diagram a')]
  const sections = [...document.querySelectorAll<HTMLElement>('.layer')]
  const mark = () => {
    const line = innerHeight * 0.35
    let current: HTMLElement | undefined
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s
    for (const a of links) {
      if (current && a.hash === `#${current.id}`) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
  }
  let queued = false
  addEventListener('scroll', () => queued || ((queued = true), requestAnimationFrame(() => ((queued = false), mark()))), { passive: true })
  mark()
}

function filterHistory() {
  const chips = [...document.querySelectorAll<HTMLButtonElement>('.chip')]
  const items = [...document.querySelectorAll<HTMLElement>('.event')]
  const periods = [...document.querySelectorAll<HTMLElement>('[data-period]')]
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const layer = chip.dataset.layer ?? ''
      for (const c of chips) c.setAttribute('aria-pressed', String(c === chip))
      for (const item of items) item.hidden = !!layer && item.dataset.layer !== layer
      for (const p of periods) p.hidden = ![...p.querySelectorAll<HTMLElement>('.event')].some((e) => !e.hidden)
    })
  }
}

function searchFigures() {
  const input = document.querySelector<HTMLInputElement>('#figure-search')
  const none = document.querySelector<HTMLElement>('#figure-none')
  if (!input || !none) return
  const items = [...document.querySelectorAll<HTMLElement>('.figure')]
  const groups = [...document.querySelectorAll<HTMLElement>('.figure-group')]
  const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  input.addEventListener('input', () => {
    const q = fold(input.value.trim())
    for (const item of items) item.hidden = !!q && !(item.dataset.name ?? '').includes(q) && !fold(item.textContent ?? '').includes(q)
    for (const g of groups) g.hidden = !g.querySelector('.figure:not([hidden])')
    none.hidden = items.some((i) => !i.hidden)
  })
}
