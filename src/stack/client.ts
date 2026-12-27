// The library in the browser: the site's navigation, one layer of the map at a
// time (src/doc/explorer.ts), the history's layer filter and the figures'
// search. Everything reads without it.

import { initPage } from '../page.ts'
import { explore, initExplorers } from '../doc/explorer.ts'
import type { View } from './render.ts'
import type { Lang } from '../i18n.ts'

export async function initStack() {
  const body = document.body
  const view = body.dataset.view as View
  const lang = (document.documentElement.lang === 'fr' ? 'fr' : 'en') as Lang
  // the dev server serves the empty frame; the build fills it beforehand
  if (view === 'story') {
    void import('../story/client.ts').then((m) => m.initStory(lang))
    return
  }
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
  if (view === 'product') {
    void import('../product/client.ts').then((m) => m.initProduct(lang))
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
  if (view === 'audio') {
    void import('../audio/client.ts').then((m) => m.initAudio(lang))
    return
  }
  if (view === 'mouse') {
    void import('../mouse/client.ts').then((m) => m.initMouse(lang))
    return
  }
  if (view === 'hdd') {
    void import('../hdd/client.ts').then((m) => m.initHdd(lang))
    return
  }
  if (view === 'cooling') {
    void import('../cooling/client.ts').then((m) => m.initCooling(lang))
    return
  }
  if (view === 'tpm') {
    void import('../tpm/client.ts').then((m) => m.initTpm(lang))
    return
  }
  if (view === 'camera') {
    void import('../camera/client.ts').then((m) => m.initCamera(lang))
    return
  }
  if (view === 'usb') {
    void import('../usb/client.ts').then((m) => m.initUsb(lang))
    return
  }
  if (view === 'battery') {
    void import('../battery/client.ts').then((m) => m.initBattery(lang))
    return
  }
  if (view === 'touch') {
    void import('../touch/client.ts').then((m) => m.initTouch(lang))
    return
  }
  if (view === 'gps') {
    void import('../gps/client.ts').then((m) => m.initGps(lang))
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
  if (view === 'performance') {
    void import('../performance/client.ts').then((m) => m.initPerformance(lang))
    return
  }
  if (view === 'mathematics') {
    void import('../mathematics/client.ts').then((m) => m.initMathematics(lang))
    return
  }
  if (view === 'theory') {
    void import('../theory/client.ts').then((m) => m.initTheory(lang))
    return
  }
  if (view === 'algorithms') {
    void import('../algorithms/client.ts').then((m) => m.initAlgorithms(lang))
    return
  }
  if (view === 'research') {
    void import('../research/client.ts').then((m) => m.initResearch(lang))
    return
  }
  if (view === 'formal') {
    void import('../formal/client.ts').then((m) => m.initFormal(lang))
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
    // only in development: a built page carries its markup, and the long texts stay out of its script
    const { stackHtml } = await import('./render.ts')
    for (const [id, markup] of Object.entries(stackHtml(view, lang))) document.getElementById(id)!.innerHTML = markup
  }
  initPage({ scenes: {}, three: false })
  if (view === 'map') initExplorers(lang)
  if (view === 'history') readHistory(lang)
  if (view === 'figures') readFigures(lang)
}

// one period, one event
function readHistory(lang: Lang) {
  const root = document.querySelector<HTMLElement>('.reading'), pick = document.querySelector<HTMLSelectElement>('#event-layer')
  if (!root || !pick) return
  const keep = explore({
    root, nav: root.querySelector<HTMLElement>('.jump'), groups: [...root.querySelectorAll<HTMLElement>('.period')], items: [...root.querySelectorAll<HTMLElement>('.event')], after: ':scope > h2',
    name: (i) => `<span>${i.querySelector('h3')!.textContent}</span><small>${i.dataset.year}</small>`,
    reset: () => { pick.value = ''; filter() },
  }, lang)
  const filter = () => { keep?.((i) => !pick.value || i.dataset.layer === pick.value) }
  pick.addEventListener('change', filter)
}

// one layer, one person
function readFigures(lang: Lang) {
  const root = document.querySelector<HTMLElement>('.reading'), input = document.querySelector<HTMLInputElement>('#figure-search')
  const none = document.querySelector<HTMLElement>('#figure-none')
  if (!root || !input || !none) return
  const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const keep = explore({
    root, nav: root.querySelector<HTMLElement>('.jump'), groups: [...root.querySelectorAll<HTMLElement>('.figure-group')], items: [...root.querySelectorAll<HTMLElement>('.figure')], after: ':scope > h2',
    name: (i) => { const h = i.querySelector('h3')!; return `<span>${h.firstChild!.textContent}</span><small>${i.dataset.year}</small>` },
    reset: () => { input.value = ''; filter() },
  }, lang)
  const texts = new Map([...root.querySelectorAll<HTMLElement>('.figure')].map((i) => [i, fold(i.textContent ?? '')]))
  const filter = () => {
    const q = fold(input.value.trim())
    const found = !!keep?.((i) => !q || texts.get(i)!.includes(q))
    none.hidden = found
    root.classList.toggle('xp-empty', !found)
  }
  input.addEventListener('input', filter)
}
