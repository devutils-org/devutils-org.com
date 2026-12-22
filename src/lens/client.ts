// A lens view in the browser: the Obsidian-style graph (an SVG force layout
// with one hub per layer, or per specialty), its side panel, the specialty
// cards one at a time, and the orientation ranking. Same graph as the maker's
// portfolio. The page reads without it; only the graph needs it.

import docNames from '../doc/names.json' with { type: 'json' }
import { expand, expander } from '../glossary/expand.ts'
import { initPage } from '../page.ts'
import { initExplorers } from '../doc/explorer.ts'
import type { Lang } from '../i18n.ts'
import { allLayers, rails, stack } from '../stack/layers.ts'
import { colorOf } from '../stack/render.ts'
import type { LensConfig, LensData, LensNode as SecNode, Spec } from './types.ts'

type SecData = LensData
type NodeType = string
const SVGNS = 'http://www.w3.org/2000/svg'

type Attrs = Record<string, string | number | undefined>
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, parent?: Element, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) e.setAttribute(k, String(v))
  if (text !== undefined) e.textContent = text
  if (parent) parent.appendChild(e)
  return e
}
function sv(tag: string, attrs: Attrs = {}, parent?: Element, text?: string): SVGElement {
  const e = document.createElementNS(SVGNS, tag) as SVGElement
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) e.setAttribute(k, String(v))
  if (text !== undefined) e.textContent = text
  if (parent) parent.appendChild(e)
  return e
}
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

interface GNode {
  id: string
  label: string
  hub: boolean
  num?: string
  color?: string
  node?: SecNode
  hubs: string[]
  r: number
  lw: number
  x: number
  y: number
  vx: number
  vy: number
  ax: number
  ay: number
  g?: SVGElement
  c?: SVGElement
  t?: SVGElement
  moved?: boolean
  p0?: [number, number]
}
interface GEdge { a: string; b: string; spoke: boolean; main: boolean; line?: SVGElement }

// fill: the page's HTML, for the dev server, which serves the empty frame (the build fills it beforehand)
export async function initLens(cfg: LensConfig, lang: Lang, load: () => Promise<LensData>, fill: () => Promise<Record<string, string>>) {
  if (!document.querySelector('#main')?.firstElementChild) {
    for (const [id, markup] of Object.entries(await fill())) document.getElementById(id)!.innerHTML = markup
  }
  initPage({ scenes: {}, three: false })
  initExplorers(lang)
  new LensView(cfg, lang, await load())
}

class LensView {
  fr: boolean
  cfg: LensConfig
  TYPES: string[]
  COLOR: Record<string, string>
  concept: string
  d: SecData
  byId = new Map<string, SecNode>()
  spec = new Map<string, Spec>()
  dependents = new Map<string, string[]>()
  protects = new Map<string, string[]>()
  layerName = new Map<string, string>()
  layerNum = new Map<string, string>()
  // graph state
  mode: 'layer' | 'spec' = 'layer'
  focus = ''
  typesOn: Set<NodeType>
  nodes: GNode[] = []
  hubs: GNode[] = []
  all: GNode[] = []
  edges: GEdge[] = []
  G = new Map<string, GNode>()
  nbrs = new Map<string, Set<string>>()
  pos = new Map<string, [number, number]>()
  GW = 0; GH = 0; W = 0; H = 0
  alpha = 0
  nsc = 1
  dragging: GNode | null = null
  selected: string | null = null
  chain = new Set<string>()
  running = false
  view = { s: 1, x: 0, y: 0 }
  host!: HTMLElement
  svg!: SVGSVGElement
  world!: SVGElement
  edgeLayer!: SVGElement
  hubLayer!: SVGElement
  nodeLayer!: SVGElement
  panel!: HTMLElement
  focusSel!: HTMLSelectElement
  typeBox!: HTMLElement
  modeBox!: HTMLElement

  constructor(cfg: LensConfig, lang: Lang, d: SecData) {
    this.fr = lang === 'fr'
    this.cfg = cfg
    this.TYPES = cfg.kinds.map((k) => k.key)
    this.COLOR = Object.fromEntries(cfg.kinds.map((k) => [k.key, k.color]))
    this.concept = this.TYPES[this.TYPES.length - 1]
    this.typesOn = new Set(this.TYPES)
    this.d = d
    for (const l of allLayers) this.layerName.set(l.id, l.name[this.fr ? 1 : 0])
    stack.forEach((l, i) => this.layerNum.set(l.id, String(i + 1).padStart(2, '0')))
    for (const r of rails) this.layerNum.set(r.id, '·')
    for (const s of d.specs) this.spec.set(s.id, s)
    for (const n of d.nodes) { this.byId.set(n.id, n); this.dependents.set(n.id, []); this.protects.set(n.id, []) }
    for (const n of d.nodes) {
      n.deps = (n.deps ?? []).filter((x) => this.byId.has(x) && x !== n.id)
      for (const x of n.deps) this.dependents.get(x)!.push(n.id)
      for (const c of n.counters ?? []) this.protects.get(c)?.push(n.id)
    }
    this.specCards()
    this.quiz()
    this.layerButtons()
    this.graph()
  }

  t(en: string, fr: string) { return this.fr ? fr : en }
  typeName(t: NodeType, plural = false) {
    const k = this.cfg.kinds.find((x) => x.key === t)
    if (!k) return t
    return (this.fr ? k.fr : k.en)[plural ? 0 : 1]
  }
  tr(t: readonly [string, string]) { return t[this.fr ? 1 : 0] }

  // ---------------------------------------------------------------- specialties: one card beside the list
  specCards() {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.sp-list a[data-spec]')]
    const cards = [...document.querySelectorAll<HTMLElement>('.sp-card')]
    if (!links.length) return
    document.querySelector('.sp')?.classList.add('one')
    const show = (id: string) => {
      for (const c of cards) c.hidden = c.id !== `spec-${id}`
      for (const a of links) a.toggleAttribute('aria-current', a.dataset.spec === id)
    }
    for (const a of links) a.addEventListener('click', (e) => { e.preventDefault(); show(a.dataset.spec!); history.replaceState(null, '', `#spec-${a.dataset.spec}`) })
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-spec-map]')) {
      b.hidden = false
      b.addEventListener('click', () => { this.toMap(); this.setMode('spec', `spec:${b.dataset.specMap}`) })
    }
    // a link to a card elsewhere in the page opens that card
    const fromHash = () => {
      const m = /^#spec-(.+)$/.exec(location.hash)
      if (m && this.spec.has(m[1])) { show(m[1]); document.getElementById('specialties')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' }); return true }
      return false
    }
    document.addEventListener('click', (e) => {
      const a = (e.target as Element).closest?.('a[href^="#spec-"]') as HTMLAnchorElement | null
      if (!a || a.closest('.sp-list')) return
      e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')!); fromHash()
    })
    if (!fromHash()) show(this.d.specs[0].id)
    // a node named in the journey opens its card on the graph
    document.addEventListener('click', (e) => {
      const a = (e.target as Element).closest?.('#journey a[href^="#n-"]') as HTMLAnchorElement | null
      if (!a) return
      e.preventDefault(); this.toMap(); this.select(a.getAttribute('href')!.slice(3))
    })
  }
  showSpec(id: string) {
    const a = document.querySelector<HTMLAnchorElement>(`.sp-list a[data-spec="${CSS.escape(id)}"]`)
    a?.click()
    document.getElementById('specialties')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' })
  }

  // ---------------------------------------------------------------- orientation
  quiz() {
    const form = document.getElementById('qz-form') as HTMLFormElement | null
    if (!form) return
    const KEY = this.cfg.storageKey
    let answers: Record<string, number> = {}
    try { answers = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {} } catch { answers = {} }
    for (const [i, j] of Object.entries(answers)) { const x = document.getElementById(`q${i}a${j}`) as HTMLInputElement | null; if (x) x.checked = true }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(answers)) } catch { /* storage may be off */ } }
    const note = document.getElementById('qz-note')!, bars = document.getElementById('qz-bars')!
    const reset = document.getElementById('qz-reset') as HTMLButtonElement
    reset.hidden = false
    const qs = this.d.guide.questions
    const score = () => {
      const pts = new Map(this.d.specs.map((s) => [s.id, 0]))
      let n = 0
      for (const [i, j] of Object.entries(answers)) {
        const a = qs[+i]?.answers[j]
        if (!a) continue
        n++
        for (const [k, v] of Object.entries(a.points)) if (pts.has(k)) pts.set(k, pts.get(k)! + v)
      }
      bars.textContent = ''
      note.textContent = n
        ? this.t(`${n} answer${n > 1 ? 's' : ''} out of ${qs.length}. Click a branch to read its card.`, `${n} réponse${n > 1 ? 's' : ''} sur ${qs.length}. Clique une branche pour lire sa fiche.`)
        : this.t('Answer the questions: the ranking updates with every answer.', 'Réponds aux questions : le classement se met à jour à chaque réponse.')
      if (!n) return
      const max = Math.max(1, ...pts.values())
      for (const [id, v] of [...pts].sort((a, b) => b[1] - a[1])) {
        const li = el('li', {}, bars)
        const b = el('button', { type: 'button' }, li, this.spec.get(id)!.label)
        b.addEventListener('click', () => this.showSpec(id))
        el('i', { style: `width:${Math.round((v / max) * 100)}%` }, el('span', { class: 'bt', 'aria-hidden': 'true' }, li))
        el('b', {}, li, String(v))
      }
    }
    form.addEventListener('change', (e) => {
      const t = e.target as HTMLInputElement
      const m = /^q(\d+)$/.exec(t.name)
      if (!m) return
      answers[m[1]] = +t.value; save(); score()
    })
    form.addEventListener('submit', (e) => e.preventDefault())
    reset.addEventListener('click', () => { answers = {}; form.reset(); save(); score() })
    score()
  }

  // each layer of the list opens on the map
  layerButtons() {
    for (const li of document.querySelectorAll<HTMLElement>('.sec-layer')) {
      const id = li.id.replace(/^layer-/, '')
      const b = el('button', { type: 'button', class: 'sec-btn small' }, li.querySelector('.sec-row')!, this.t('On the map', 'Sur la carte'))
      b.addEventListener('click', () => { this.toMap(); this.setMode('layer', id) })
    }
  }
  toMap() { document.getElementById('graph')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' }) }

  // ---------------------------------------------------------------- graph: data for the current mode, filter and focus
  hubsFor(mode: 'layer' | 'spec'): GNode[] {
    const blank = { hubs: [], r: 11, lw: 0, x: 0, y: 0, vx: 0, vy: 0 }
    if (mode === 'layer') {
      const ring = stack.filter((l) => this.d.layers.some((x) => x.id === l.id))
      const hs: GNode[] = ring.map((l, i) => {
        const a = Math.PI / 2 + 0.25 + (i / (ring.length - 1)) * (Math.PI * 2 - 0.5)
        return { ...blank, id: l.id, hub: true, label: this.layerName.get(l.id)!, num: this.layerNum.get(l.id), color: colorOf(l.id), ax: 0.5 + Math.cos(a) * 0.42, ay: 0.5 + Math.sin(a) * 0.42 }
      })
      const used = rails.filter((r) => this.d.layers.some((x) => x.id === r.id))
      used.forEach((r, i) => hs.push({ ...blank, id: r.id, hub: true, label: this.layerName.get(r.id)!, color: colorOf(r.id), ax: 0.5 + (i - (used.length - 1) / 2) * 0.16, ay: 0.5 }))
      return hs
    }
    return this.d.specs.map((s, i) => {
      const a = -Math.PI / 2 + (i / this.d.specs.length) * Math.PI * 2
      return { ...blank, id: `spec:${s.id}`, hub: true, label: s.label, color: '#d3d5e0', ax: 0.5 + Math.cos(a) * 0.42, ay: 0.5 + Math.sin(a) * 0.42 }
    })
  }

  build() {
    let hubs = this.hubsFor(this.mode)
    let list: SecNode[]
    const on = (n: SecNode) => this.typesOn.has(n.type)
    if (this.mode === 'layer') {
      list = this.d.nodes.filter(on)
      if (this.focus) {
        const ids = new Set(list.filter((n) => n.layer === this.focus).map((n) => n.id))
        for (const id of [...ids]) for (const x of this.byId.get(id)!.deps ?? []) if (on(this.byId.get(x)!)) ids.add(x)
        list = this.d.nodes.filter((n) => ids.has(n.id))
      }
    } else {
      list = this.d.nodes.filter((n) => n.type !== this.concept && on(n) && (n.disc ?? []).some((x) => this.spec.has(x)))
      if (this.focus) list = list.filter((n) => n.disc!.includes(this.focus.slice(5)))
    }
    if (this.focus) hubs = hubs.filter((h) => h.id === this.focus).map((h) => ({ ...h, ax: 0.5, ay: 0.5 }))
    const hubIds = new Set(hubs.map((h) => h.id)), nodeIds = new Set(list.map((n) => n.id))
    const nodes: GNode[] = list.map((n) => {
      const r = Math.min(12, 4 + Math.sqrt(this.dependents.get(n.id)!.length) * 1.7)
      return { id: n.id, label: n.label, hub: false, node: n, r, lw: n.label.length * 13 * 0.54 + 4, x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0,
        hubs: this.mode === 'layer' ? [n.layer] : (n.disc ?? []).filter((x) => this.spec.has(x)).map((x) => `spec:${x}`) }
    })
    const edges: GEdge[] = []
    for (const k of nodes) {
      k.hubs.forEach((h, j) => { if (hubIds.has(h)) edges.push({ a: k.id, b: h, spoke: true, main: j === 0 }) })
      if (this.mode === 'layer') for (const x of k.node!.deps ?? []) if (nodeIds.has(x)) edges.push({ a: k.id, b: x, spoke: false, main: false })
    }
    for (const h of hubs) h.lw = h.label.length * 15 * 0.56 + 6
    this.nodes = nodes; this.hubs = hubs; this.all = [...nodes, ...hubs]; this.edges = edges
    this.G = new Map(this.all.map((k) => [k.id, k]))
    this.nbrs = new Map(this.all.map((k) => [k.id, new Set([k.id])]))
    for (const e of edges) { this.nbrs.get(e.a)!.add(e.b); this.nbrs.get(e.b)!.add(e.a) }
    this.layout()
    this.render()
  }

  key() { return `${this.mode}|${this.focus}|` }
  layout() {
    const f = Math.max(1, Math.sqrt(this.all.length / 90))
    const z = Math.max(1, 860 / this.GW, 560 / this.GH)
    this.W = this.GW * z * f; this.H = this.GH * z * f
    const key = this.key()
    let seeded = 0
    for (const h of this.hubs) { h.x = h.ax * this.W; h.y = h.ay * this.H }
    this.nodes.forEach((k, i) => {
      const p = this.pos.get(key + k.id)
      if (p) { k.x = p[0] * this.W; k.y = p[1] * this.H; seeded++; return }
      const o = this.G.get(k.hubs.find((h) => this.G.has(h)) ?? '') ?? { x: this.W / 2, y: this.H / 2 }
      k.x = o.x + Math.cos(i * 2.39996) * 40 * f; k.y = o.y + Math.sin(i * 2.39996) * 40 * f
    })
    this.alpha = 1
    const n = seeded && seeded === this.nodes.length ? 40 : 320
    for (let i = 0; i < n; i++) this.tick()
    this.untangle()
    this.keep()
    this.alpha = 0
  }
  keep() { const key = this.key(); for (const k of this.nodes) this.pos.set(key + k.id, [k.x / this.W, k.y / this.H]) }

  tick() {
    const a = this.alpha, A = this.all, L = A.length, LH = 30
    for (let i = 0; i < L; i++) {
      const p = A[i]
      for (let j = i + 1; j < L; j++) {
        const q = A[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy || 1
        if (d2 > 90000) continue
        const d = Math.sqrt(d2), f = (9000 * a) / d2
        p.vx -= (dx / d) * f; p.vy -= (dy / d) * f; q.vx += (dx / d) * f; q.vy += (dy / d) * f
        const min = p.r + q.r + 10
        if (d < min) { const s = ((min - d) / d) * 0.25; p.x -= dx * s; p.y -= dy * s; q.x += dx * s; q.y += dy * s }
        const ox = (p.lw + q.lw) / 2 + 8 - Math.abs(dx), oy = LH - Math.abs(dy)
        if (ox > 0 && oy > 0) {
          if (ox / ((p.lw + q.lw) / 2) < oy / LH) { const s = (dx < 0 ? -1 : 1) * ox * 0.1; p.x -= s; q.x += s }
          else { const s = (dy < 0 ? -1 : 1) * oy * 0.1; p.y -= s; q.y += s }
        }
      }
    }
    for (const e of this.edges) {
      const s = this.G.get(e.a)!, t = this.G.get(e.b)!, dx = t.x - s.x, dy = t.y - s.y, d = Math.sqrt(dx * dx + dy * dy) || 1
      const want = (e.spoke ? (e.main ? 70 : 160) : 150) + s.r + t.r
      const k = (e.spoke && e.main ? 0.05 : 0.004) * a * (d - want) / d
      const hs = t.hub ? 0.1 : 1
      s.vx += dx * k; s.vy += dy * k; t.vx -= dx * k * hs; t.vy -= dy * k * hs
    }
    for (const k of A) {
      if (k.hub) { if (k !== this.dragging) { k.x = k.ax * this.W; k.y = k.ay * this.H } continue }
      k.vx += (this.W / 2 - k.x) * 0.0015 * a; k.vy += (this.H / 2 - k.y) * 0.0015 * a
      if (k === this.dragging) { k.vx = k.vy = 0; continue }
      k.vx *= 0.6; k.vy *= 0.6; k.x += k.vx; k.y += k.vy
      this.clamp(k)
    }
    this.alpha = Math.max(this.alpha * 0.985, this.dragging ? 0.3 : 0)
  }
  clamp(k: GNode) {
    k.x = Math.max(k.lw / 2 + 6, Math.min(this.W - k.lw / 2 - 6, k.x))
    k.y = Math.max(k.r + 8, Math.min(this.H - k.r - 24, k.y))
  }
  untangle() {
    const A = this.all, LH = 30
    for (let it = 0; it < 120; it++) {
      let moved = false
      for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
        const a = A[i], b = A[j], dx = b.x - a.x, dy = b.y - a.y
        const ox = (a.lw + b.lw) / 2 + 6 - Math.abs(dx), oy = LH + 2 - Math.abs(dy)
        if (ox > 0 && oy > 0) {
          moved = true
          if (ox < oy * 1.5) { const s = (dx < 0 ? -1 : 1) * ox * 0.5; if (!a.hub) a.x -= s; if (!b.hub) b.x += s }
          else { const s = (dy < 0 ? -1 : 1) * oy * 0.5; if (!a.hub) a.y -= s; if (!b.hub) b.y += s }
        }
      }
      for (const k of A) if (!k.hub) this.clamp(k)
      if (!moved) break
    }
  }

  render() {
    this.edgeLayer.textContent = ''; this.hubLayer.textContent = ''; this.nodeLayer.textContent = ''
    for (const e of this.edges) e.line = sv('line', { class: e.spoke ? (e.main ? 'km-edge km-spoke' : 'km-edge') : 'km-edge' }, this.edgeLayer)
    for (const h of this.hubs) {
      const g = sv('g', { class: 'km-hub', tabindex: 0, role: 'button', 'aria-label': `${h.num && h.num !== '·' ? `${h.num} ` : ''}${h.label}`, style: `--lc:${h.color}` }, this.hubLayer)
      h.c = sv('circle', { class: 'km-hub-c', r: h.r }, g)
      h.t = sv('text', { class: 'km-hub-l', y: h.r + 18, 'text-anchor': 'middle' }, g, `${h.num && h.num !== '·' ? `${h.num} · ` : ''}${h.label}`)
      h.g = g; this.events(h, g)
    }
    for (const k of this.nodes) {
      const n = k.node!
      const g = sv('g', { class: 'km-node', tabindex: 0, role: 'button', 'data-t': n.type, 'aria-label': `${n.label}: ${this.typeName(n.type)}` }, this.nodeLayer)
      sv('circle', { class: 'km-hit', r: Math.max(k.r + 6, 12) }, g)
      sv('circle', { class: 'km-ring', r: k.r, stroke: this.COLOR[n.type] }, g)
      if (n.type !== this.concept) sv('circle', { r: Math.max(1.8, k.r * 0.45), fill: this.COLOR[n.type] }, g)
      sv('text', { class: 'km-label', y: k.r + 15, 'text-anchor': 'middle' }, g, n.label)
      k.g = g; this.events(k, g)
    }
    this.view = this.home(); this.apply()
    this.mark(this.selected && this.G.has(this.selected) ? this.selected : null)
  }
  draw() {
    for (const e of this.edges) {
      const s = this.G.get(e.a)!, t = this.G.get(e.b)!
      e.line!.setAttribute('x1', s.x.toFixed(1)); e.line!.setAttribute('y1', s.y.toFixed(1))
      e.line!.setAttribute('x2', t.x.toFixed(1)); e.line!.setAttribute('y2', t.y.toFixed(1))
    }
    for (const k of this.all) k.g!.setAttribute('transform', `translate(${k.x.toFixed(1)},${k.y.toFixed(1)})${k.hub || this.nsc === 1 ? '' : ` scale(${this.nsc.toFixed(2)})`}`)
  }
  frame = () => {
    this.tick(); this.draw()
    if (this.alpha > 0.002 || this.dragging) requestAnimationFrame(this.frame)
    else { this.running = false; this.keep() }
  }
  wake() { if (!this.running) { this.running = true; requestAnimationFrame(this.frame) } }

  // the whole world fits the box at home; the names of small nodes show once zoomed in enough to read
  home() { const s = Math.min(this.GW / this.W, this.GH / this.H) * 0.96; return { s, x: (this.GW - this.W * s) / 2, y: (this.GH - this.H * s) / 2 } }
  apply() {
    const v = this.view
    this.world.setAttribute('transform', `translate(${v.x},${v.y}) scale(${v.s})`)
    this.svg.classList.toggle('far', v.s < 0.78)
    this.nsc = Math.min(2.6, Math.max(1, 0.85 / v.s))
    if (this.edges.length && this.edges[0].line) this.draw()
    const hs = 0.93 / Math.min(1, v.s)
    for (const h of this.hubs) {
      h.t?.setAttribute('font-size', (14 * hs).toFixed(1)); h.t?.setAttribute('y', (h.r + 18 * hs).toFixed(1))
      h.c?.setAttribute('r', (h.r * Math.min(hs, 1.8)).toFixed(1))
    }
  }
  point(cx: number, cy: number) { const m = this.svg.getScreenCTM()!.inverse(), p = this.svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(m) }
  toWorld(ev: PointerEvent) { const p = this.point(ev.clientX, ev.clientY); return { x: (p.x - this.view.x) / this.view.s, y: (p.y - this.view.y) / this.view.s } }
  zoomAt(f: number, cx: number, cy: number) {
    const v = this.view, s = Math.max(this.home().s * 0.6, Math.min(3, v.s * f))
    v.x = cx - ((cx - v.x) * s) / v.s; v.y = cy - ((cy - v.y) * s) / v.s; v.s = s; this.apply()
  }

  events(k: GNode, g: SVGElement) {
    g.addEventListener('pointerenter', () => { if (!this.dragging) this.hilite(k.id) })
    g.addEventListener('pointerleave', () => { if (!this.dragging) this.hilite(null) })
    g.addEventListener('focus', () => this.hilite(k.id))
    g.addEventListener('blur', () => this.hilite(null))
    g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this.pick(k) } })
    g.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); g.setPointerCapture(ev.pointerId); this.dragging = k; k.moved = false; k.p0 = [ev.clientX, ev.clientY] })
    g.addEventListener('pointermove', (ev) => {
      if (this.dragging !== k) return
      if (!k.moved && Math.abs(ev.clientX - k.p0![0]) + Math.abs(ev.clientY - k.p0![1]) < 4) return
      if (!k.moved) { this.alpha = Math.max(this.alpha, 0.3); this.wake() }
      const p = this.toWorld(ev); k.x = p.x; k.y = p.y; k.moved = true
    })
    const end = () => {
      if (this.dragging !== k) return
      this.dragging = null
      if (!k.moved) this.pick(k)
      else if (k.hub) { k.ax = k.x / this.W; k.ay = k.y / this.H }
    }
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end)
  }
  pick(k: GNode) { if (k.hub) this.selectHub(k.id); else this.select(k.id) }

  chainOf(id: string) {
    const seen = new Set<string>(), order: string[] = []
    const walk = (x: string) => { if (seen.has(x)) return; seen.add(x); for (const y of this.byId.get(x)?.deps ?? []) walk(y); order.push(x) }
    walk(id)
    return order   // prerequisites first, the node itself last
  }
  hilite(id: string | null) {
    const show = id ?? (this.selected && this.G.has(this.selected) ? this.selected : null)
    this.svg.classList.toggle('focus', !!show)
    const nb = show ? this.nbrs.get(show)! : null
    const chain = show && show === this.selected ? this.chain : new Set<string>()
    for (const e of this.edges) {
      e.line!.classList.toggle('on', !!show && (e.a === show || e.b === show))
      e.line!.classList.toggle('chain', !e.spoke && chain.has(e.a) && chain.has(e.b))
    }
    for (const k of this.all) k.g!.classList.toggle('near', !!nb && (nb.has(k.id) || chain.has(k.id)))
  }
  mark(id: string | null) {
    this.chain = new Set(id && this.byId.has(id) ? this.chainOf(id) : [])
    for (const k of this.nodes) k.g!.classList.toggle('sel', k.id === id)
    this.hilite(null)
  }
  // a node hidden by the type filter or the focus comes back on the map
  ensure(id: string) {
    if (this.G.has(id)) return
    const n = this.byId.get(id)!
    if (!this.typesOn.has(n.type)) { this.typesOn.add(n.type); this.syncTypes() }
    if (this.mode === 'spec' && (n.type === this.concept || !(n.disc ?? []).length)) { this.mode = 'layer'; this.syncMode() }
    this.focus = ''; this.syncFocus(); this.build()
  }
  select(id: string) {
    if (!this.byId.has(id)) return
    this.ensure(id)
    this.selected = id; this.mark(id)
    const k = this.G.get(id)
    if (k && this.view.s < 0.9) { const s = 1.05; this.view = { s, x: this.GW / 2 - k.x * s, y: this.GH / 2 - k.y * s }; this.apply() }
    this.panelNode(this.byId.get(id)!)
  }
  selectHub(id: string) {
    this.selected = null; this.mark(null)
    if (id.startsWith('spec:')) this.panelSpec(id.slice(5)); else this.panelLayer(id)
  }

  // ---------------------------------------------------------------- side panel
  sub(text: string) { el('p', { class: 'sub' }, this.panel, text) }
  lnk(id: string, parent: Element) {
    const b = el('button', { type: 'button', class: 'lnk' }, parent, this.byId.get(id)!.label)
    b.addEventListener('click', () => this.select(id))
    b.addEventListener('pointerenter', () => { if (this.G.has(id)) this.hilite(id) })
    b.addEventListener('pointerleave', () => this.hilite(null))
  }
  idList(ids: string[], max = 99) {
    const ul = el('ul', { class: 'why' }, this.panel)
    for (const x of ids.slice(0, max)) {
      const n = this.byId.get(x)!, li = el('li', {}, ul)
      el('i', { class: 'dot', style: `border-color:${this.COLOR[n.type]}` }, li)
      this.lnk(x, li)
      li.append(` · ${this.typeName(n.type)}, ${this.layerName.get(n.layer) ?? ''}`)
    }
    if (ids.length > max) el('li', {}, ul, this.t(`and ${ids.length - max} more`, `et ${ids.length - max} autres`))
  }
  tags(ids: string[]) {
    const ul = el('ul', { class: 'tags' }, this.panel)
    for (const s of ids) {
      const sp = this.spec.get(s)
      if (!sp) continue
      el('button', { type: 'button', class: 'layer-tag' }, el('li', {}, ul), sp.label).addEventListener('click', () => this.showSpec(s))
    }
  }
  meter(v: number, parent: Element) { const m = el('span', { class: 'sec-meter', 'aria-hidden': 'true' }, parent); for (let i = 1; i <= 3; i++) el('i', { class: i <= v ? 'on' : '' }, m) }
  panelNode(n: SecNode) {
    const pn = this.panel; pn.textContent = ''
    el('h3', {}, pn, n.label)
    const grp = el('p', { class: 'grp' }, pn)
    el('i', { class: 'dot', style: `border-color:${this.COLOR[n.type]}` }, grp)
    grp.append(`${this.typeName(n.type)} · `)
    const lb = el('button', { type: 'button', class: 'lnk' }, grp, `${this.layerNum.get(n.layer) && this.layerNum.get(n.layer) !== '·' ? `${this.layerNum.get(n.layer)} ` : ''}${this.layerName.get(n.layer) ?? ''}`)
    lb.addEventListener('click', () => this.selectHub(n.layer))
    if (n.level) { grp.append(` · ${[this.t('beginner', 'débutant'), this.t('intermediate', 'intermédiaire'), this.t('advanced', 'avancé')][n.level - 1]} `); this.meter(n.level, grp) }
    const x = expander((this.fr ? 'fr' : 'en'), this.cfg.view)
    el('p', {}, pn).innerHTML = x(n.desc)
    if (n.examples) { const p = el('p', {}, pn); el('b', {}, p, this.t('Real case: ', 'Cas réel : ')); p.insertAdjacentHTML('beforeend', x(n.examples)) }
    if (n.disc?.length) { this.sub(this.tr(this.cfg.branches ?? ['Specialties', 'Spécialités'])); this.tags(n.disc) }
    const deps = n.deps ?? []
    if (deps.length) { this.sub(this.t('Direct prerequisites', 'Prérequis directs')); this.idList(deps) }
    const chain = this.chainOf(n.id).slice(0, -1)
    if (chain.length > deps.length) {
      this.sub(this.t(`Full learning path · ${chain.length} steps`, `Chemin d’apprentissage complet · ${chain.length} étapes`))
      const ol = el('ol', { class: 'path' }, pn)
      for (const x of chain) this.lnk(x, el('li', {}, ol))
      el('li', { class: 'end' }, ol, n.label)
    }
    const cb = (n.counters ?? []).filter((c) => this.byId.has(c))
    if (cb.length) { this.sub(this.tr(this.cfg.counters[0])); this.idList(cb) }
    const pr = this.protects.get(n.id)!
    if (pr.length) { this.sub(this.tr(this.cfg.counters[1])); this.idList(pr) }
    const dn = this.dependents.get(n.id)!
    if (dn.length) { this.sub(this.t(`Leads to · ${dn.length}`, `Ouvre la voie à · ${dn.length}`)); this.idList(dn, 10) }
    if (n.tools?.length) { this.sub(this.t('Tools', 'Outils')); const ul = el('ul', { class: 'tags' }, pn); for (const x of n.tools) el('li', { class: 'layer-tag' }, ul, x) }
    if (n.hw?.length) {
      this.sub(this.t('On the Hardware page', 'Sur la page Matériel'))
      const ul = el('ul', { class: 'tags' }, pn)
      for (const h of n.hw) el('a', { class: 'layer-tag', href: `${this.fr ? '/fr' : ''}/library/hardware/#hw-${h}` }, el('li', {}, ul), (docNames.hardware[this.fr ? 'fr' : 'en'] as Record<string, string>)[h] ?? h)
    }
    if (n.train) { this.sub(this.t('Where to practise', 'S’entraîner')); el('p', {}, pn).innerHTML = x(n.train) }
  }
  panelLayer(id: string) {
    const L = this.d.layers.find((l) => l.id === id)
    if (!L) return
    const pn = this.panel; pn.textContent = ''
    const num = this.layerNum.get(id)
    el('h3', {}, pn, `${num && num !== '·' ? `${num} · ` : ''}${this.layerName.get(id)}`)
    const p = el('p', { class: 'grp' }, pn)
    this.meter(L.level, p)
    p.append(` ${this.tr(this.cfg.discipline)}${this.fr ? ' :' : ':'} ${[this.t('almost absent', 'quasi absente'), this.t('marginal', 'marginale'), this.t('important', 'importante'), this.t('central', 'centrale')][L.level]}`)
    const x = expander((this.fr ? 'fr' : 'en'), this.cfg.view)
    el('p', {}, pn).innerHTML = x(L.verdict)
    const ids = this.d.nodes.filter((n) => n.layer === id)
    el('p', { class: 'grp' }, pn, this.TYPES.map((t) => [ids.filter((n) => n.type === t).length, this.typeName(t, true).toLowerCase()] as const).filter(([c]) => c).map(([c, t]) => `${c} ${t}`).join(' · '))
    for (const s of this.cfg.sides) { this.sub(this.tr(s.label)); el('p', {}, pn).innerHTML = x(String(L[s.key] ?? '')) }
    if (L.disciplines.length) { this.sub(this.tr(this.cfg.branches ?? ['Specialties', 'Spécialités'])); this.tags(L.disciplines) }
    const key = ids.filter((n) => n.type !== this.concept).sort((a, b) => (a.level ?? 2) - (b.level ?? 2) || this.dependents.get(b.id)!.length - this.dependents.get(a.id)!.length)
    if (key.length) { this.sub(this.t('Where to start', 'Par où commencer')); this.idList(key.map((n) => n.id), 8) }
    if (!(this.mode === 'layer' && this.focus === id)) {
      el('button', { type: 'button', class: 'sec-btn' }, pn, this.t('Isolate this layer', 'Isoler la couche')).addEventListener('click', () => this.setMode('layer', id))
    }
  }
  panelSpec(id: string) {
    const s = this.spec.get(id)
    if (!s) return
    const pn = this.panel; pn.textContent = ''
    const ids = this.d.nodes.filter((n) => n.type !== this.concept && n.disc?.includes(id)).sort((a, b) => (a.level ?? 2) - (b.level ?? 2)).map((n) => n.id)
    el('h3', {}, pn, s.label)
    el('p', { class: 'grp' }, pn, this.t(`${ids.length} techniques on the map`, `${ids.length} techniques sur la carte`))
    el('p', {}, pn).innerHTML = expand(s.pitch, (this.fr ? 'fr' : 'en'), this.cfg.view)
    this.sub(this.t('To start', 'Pour commencer')); this.idList(ids, 8)
    el('button', { type: 'button', class: 'sec-btn' }, pn, this.t('Read the full card', 'Lire la fiche complète')).addEventListener('click', () => this.showSpec(id))
  }

  // ---------------------------------------------------------------- controls
  syncTypes() { for (const b of this.typeBox.querySelectorAll('button')) b.setAttribute('aria-pressed', String(this.typesOn.has(b.dataset.t as NodeType))) }
  syncMode() { for (const b of this.modeBox.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.m === this.mode)) }
  syncFocus() {
    const s = this.focusSel; s.textContent = ''
    el('option', { value: '' }, s, this.mode === 'layer' ? this.t('All layers', 'Toutes les couches') : this.t('All specialties', 'Toutes les spécialités'))
    if (this.mode === 'layer') for (const id of [...stack.map((l) => l.id), ...rails.map((r) => r.id)]) {
      if (!this.d.layers.some((l) => l.id === id)) continue
      const num = this.layerNum.get(id)
      el('option', { value: id }, s, `${this.t('Isolate', 'Isoler')} ${num && num !== '·' ? `${num} · ` : ''}${this.layerName.get(id)}`)
    }
    else for (const x of this.d.specs) el('option', { value: `spec:${x.id}` }, s, `${this.t('Isolate', 'Isoler')} ${x.label}`)
    s.value = this.focus
  }
  setMode(m: 'layer' | 'spec', focus = '') {
    this.mode = m; this.focus = focus; this.syncMode(); this.syncFocus()
    if (focus) this.selected = null
    this.build()
    if (focus) this.selectHub(focus)
  }

  graph() {
    const host = document.getElementById('km-svg'), bar = document.getElementById('km-bar'), panel = document.getElementById('km-panel')
    if (!host || !bar || !panel) return
    this.host = host; this.panel = panel
    host.textContent = ''
    this.svg = sv('svg', { role: 'group', 'aria-label': this.cfg.words(this.fr ? 'fr' : 'en').graphCaption }, host) as SVGSVGElement
    const bg = sv('rect', { class: 'km-bg', x: -50000, y: -50000, width: 100000, height: 100000 }, this.svg)
    this.world = sv('g', {}, this.svg)
    this.edgeLayer = sv('g', {}, this.world); this.hubLayer = sv('g', {}, this.world); this.nodeLayer = sv('g', {}, this.world)

    // grouping, kinds of node, search, focus
    this.modeBox = el('div', { class: 'filters', role: 'group', 'aria-label': this.t('Group by', 'Regrouper par') }, bar)
    for (const [m, label] of [['layer', this.t('By layer', 'Par couche')], ['spec', this.tr(this.cfg.byBranch ?? ['By specialty', 'Par spécialité'])]] as const) {
      el('button', { type: 'button', class: 'chip', 'data-m': m, 'aria-pressed': String(m === 'layer'), style: '--lc:var(--fg)' }, this.modeBox, label)
        .addEventListener('click', () => { if (this.mode !== m) this.setMode(m) })
    }
    this.typeBox = el('div', { class: 'filters', role: 'group', 'aria-label': this.t('Kinds shown', 'Types affichés') }, bar)
    for (const t of this.TYPES) {
      const b = el('button', { type: 'button', class: 'chip', 'data-t': t, 'aria-pressed': 'true', style: `--lc:${this.COLOR[t]}` }, this.typeBox)
      el('i', { 'aria-hidden': 'true' }, b); b.append(this.typeName(t, true))
      b.addEventListener('click', () => {
        if (this.typesOn.has(t)) { if (this.typesOn.size > 1) this.typesOn.delete(t) } else this.typesOn.add(t)
        this.syncTypes(); this.build()
      })
    }
    const row = el('div', { class: 'km-row' }, bar)
    const box = el('div', { class: 'km-search' }, row)
    const label = el('label', { class: 'search-box' }, box)
    el('span', { class: 'sr' }, label, this.t('Find a notion', 'Chercher une notion'))
    const q = el('input', { type: 'search', id: 'km-q', placeholder: this.cfg.words(this.fr ? 'fr' : 'en').search, autocomplete: 'off', spellcheck: 'false' }, label)
    const hits = el('ul', { class: 'km-hits' }, box)
    this.focusSel = el('select', { id: 'km-focus', class: 'km-sel', 'aria-label': this.t('Isolate', 'Isoler') }, row)
    this.focusSel.addEventListener('change', () => this.setMode(this.mode, this.focusSel.value))
    q.addEventListener('input', () => {
      hits.textContent = ''
      const v = fold(q.value.trim())
      if (v.length < 2) return
      this.d.nodes.filter((n) => fold(n.label).includes(v) || (n.tools ?? []).some((x) => fold(x).includes(v)))
        .sort((a, b) => fold(a.label).indexOf(v) - fold(b.label).indexOf(v)).slice(0, 12).forEach((n) => {
          const b = el('button', { type: 'button' }, el('li', {}, hits))
          el('span', {}, b, n.label); el('small', {}, b, `${this.typeName(n.type)} · ${this.layerName.get(n.layer) ?? ''}`)
          b.addEventListener('click', () => { hits.textContent = ''; q.value = ''; this.select(n.id) })
        })
    })
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') hits.querySelector('button')?.click()
      if (e.key === 'Escape') hits.textContent = ''
    })

    // zoom and pan
    this.svg.addEventListener('wheel', (ev) => {
      if (!ev.ctrlKey && !ev.metaKey && !host.classList.contains('full')) return
      ev.preventDefault(); const p = this.point(ev.clientX, ev.clientY); this.zoomAt(ev.deltaY < 0 ? 1.12 : 1 / 1.12, p.x, p.y)
    }, { passive: false })
    const ptrs = new Map<number, { x: number; y: number }>()
    let pan: { x: number; y: number; vx: number; vy: number } | null = null, pinch: { d: number; s: number } | null = null
    const dist = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }
    bg.addEventListener('pointerdown', (ev) => {
      bg.setPointerCapture(ev.pointerId); ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
      if (ptrs.size === 2) { pan = null; pinch = { d: dist(), s: this.view.s } }
      else pan = { x: ev.clientX, y: ev.clientY, vx: this.view.x, vy: this.view.y }
    })
    bg.addEventListener('pointermove', (ev) => {
      if (!ptrs.has(ev.pointerId)) return
      ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
      if (pinch && ptrs.size === 2) {
        const [a, b] = [...ptrs.values()], mid = this.point((a.x + b.x) / 2, (a.y + b.y) / 2)
        this.zoomAt((pinch.s * dist()) / pinch.d / this.view.s, mid.x, mid.y); return
      }
      if (!pan) return
      const sc = this.GW / this.svg.getBoundingClientRect().width
      this.view.x = pan.vx + (ev.clientX - pan.x) * sc; this.view.y = pan.vy + (ev.clientY - pan.y) * sc; this.apply()
    })
    const up = (ev: PointerEvent) => { ptrs.delete(ev.pointerId); pinch = null; pan = null }
    bg.addEventListener('pointerup', up); bg.addEventListener('pointercancel', up)

    const tools = el('div', { class: 'km-tools' }, host)
    const buttons: [string, string, () => void][] = [
      ['+', this.t('Zoom in', 'Zoomer'), () => this.zoomAt(1.25, this.GW / 2, this.GH / 2)],
      ['−', this.t('Zoom out', 'Dézoomer'), () => this.zoomAt(1 / 1.25, this.GW / 2, this.GH / 2)],
      [this.t('Recentre', 'Recentrer'), this.t('Back to the whole map', 'Revenir à la vue d’ensemble'), () => { this.view = this.home(); this.apply() }],
      ['⛶', this.t('Full screen', 'Plein écran'), () => { host.classList.toggle('full') }],
    ]
    for (const [text, name, fn] of buttons) el('button', { type: 'button', 'aria-label': name, title: name }, tools, text).addEventListener('click', fn)
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') host.classList.remove('full') })

    const fit = () => {
      const w = Math.round(host.clientWidth), h = Math.round(host.clientHeight)
      if (!w || !h || (Math.abs(w - this.GW) < 4 && Math.abs(h - this.GH) < 4)) return
      const first = !this.GW
      this.GW = w; this.GH = h
      this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`); this.svg.setAttribute('width', String(w)); this.svg.setAttribute('height', String(h))
      if (first) {
        this.syncMode(); this.syncFocus(); this.build()
        const start = this.byId.get(this.cfg.startNode) ?? this.d.nodes[0]
        if (start) this.panelNode(start)
      } else { this.view = this.home(); this.apply() }
    }
    const graphResize = new ResizeObserver(fit)
    graphResize.observe(host)
  }
}
