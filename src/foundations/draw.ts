// The drawings of the scientific foundations pages, as SVG strings: graphs and
// automata, arrays, curves, and a sequence of states read one after the other.
// Every drawing carries its description; colours come from foundations.css.

import { esc } from '../html.ts'

// tones: 'on' (current), 'done', 'warn' (wrong), 'dim'; empty for the rest
export type Tone = '' | 'on' | 'done' | 'warn' | 'dim'

export const svg = (w: number, h: number, label: string, body: string) =>
  `<svg class="fx-svg" viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${esc(label)}">${body}</svg>`

export const figure = (body: string, caption: string) => `<figure class="fx-fig">${body}<figcaption>${caption}</figcaption></figure>`

export const text = (x: number, y: number, s: string | number, tone: Tone | 'muted' = '', anchor: 'start' | 'middle' | 'end' = 'middle') =>
  `<text class="${tone}" x="${x}" y="${y}" text-anchor="${anchor}">${esc(String(s))}</text>`

export interface Node { id: string; x: number; y: number; label?: string; tone?: Tone; double?: boolean; start?: boolean; r?: number }
export interface Edge { from: string; to: string; label?: string; tone?: Tone; bend?: number; plain?: boolean }

let marks = 0
// a graph: round nodes, arrows (plain: true for a line without a head), bend in pixels to
// part two edges that face each other, a loop when from = to. double circles an accepting state.
export function graph(nodes: Node[], edges: Edge[]) {
  const id = `fxa${marks++}`
  const at = new Map(nodes.map((n) => [n.id, n]))
  const f = (n: number) => n.toFixed(1)
  const line = (e: Edge) => {
    const a = at.get(e.from), b = at.get(e.to)
    if (!a || !b) throw new Error(`edge to an unknown node: ${e.from} → ${e.to}`)
    const ra = a.r ?? 20, rb = b.r ?? 20
    const head = e.plain ? '' : ` marker-end="url(#${id})"`
    if (a === b) return `<path class="edge ${e.tone ?? ''}" d="M${f(a.x - 9)} ${f(a.y - ra + 2)}C${f(a.x - 26)} ${f(a.y - ra - 34)} ${f(a.x + 26)} ${f(a.y - ra - 34)} ${f(a.x + 9)} ${f(a.y - ra - 3)}"${head}/>${e.label ? text(a.x, a.y - ra - 32, e.label, 'muted') : ''}`
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), bend = e.bend ?? 0
    const mx = (a.x + b.x) / 2 - (dy / d) * bend, my = (a.y + b.y) / 2 + (dx / d) * bend
    const from = Math.hypot(mx - a.x, my - a.y), to = Math.hypot(mx - b.x, my - b.y), gap = rb + (e.plain ? 0 : 5)
    const p = [a.x + ((mx - a.x) / from) * ra, a.y + ((my - a.y) / from) * ra, b.x + ((mx - b.x) / to) * gap, b.y + ((my - b.y) / to) * gap]
    // the label stands beside the line, on the side it bends to
    const side = bend < 0 ? -1 : 1, lx = (a.x + b.x) / 2 - (dy / d) * (bend / 2 + side * 13), ly = (a.y + b.y) / 2 + (dx / d) * (bend / 2 + side * 13)
    return `<path class="edge ${e.tone ?? ''}" d="M${f(p[0])} ${f(p[1])}Q${f(mx)} ${f(my)} ${f(p[2])} ${f(p[3])}"${head}/>${e.label ? text(lx, ly + 5, e.label, 'muted') : ''}`
  }
  const node = (n: Node) => {
    const r = n.r ?? 20
    return `${n.start ? `<path class="edge" d="M${n.x - r - 28} ${n.y}H${n.x - r - 5}" marker-end="url(#${id})"/>` : ''}<circle class="node ${n.tone ?? ''}" cx="${n.x}" cy="${n.y}" r="${r}"/>${n.double ? `<circle class="ring" cx="${n.x}" cy="${n.y}" r="${r - 4}"/>` : ''}${text(n.x, n.y + 5, n.label ?? n.id, n.tone === 'dim' ? 'muted' : '')}`
  }
  return `<defs><marker id="${id}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="head" d="M0 0L8 4L0 8z"/></marker></defs>${edges.map(line).join('')}${nodes.map(node).join('')}`
}

// a row of boxes: an array, a tape, a table line. marks: index → tone; below: what to write under a box
export function cells(x: number, y: number, values: (string | number)[], o: { size?: number; w?: number; marks?: Record<number, Tone>; index?: boolean; below?: Record<number, string>; name?: string } = {}) {
  const h = o.size ?? 36, w = o.w ?? h
  return `${o.name ? text(x - 10, y + h / 2 + 5, o.name, 'muted', 'end') : ''}${values.map((v, i) => `<rect class="cell ${o.marks?.[i] ?? ''}" x="${x + i * w}" y="${y}" width="${w}" height="${h}"/>${text(x + i * w + w / 2, y + h / 2 + 5, v)}${o.index ? text(x + i * w + w / 2, y - 7, i, 'muted') : ''}${o.below?.[i] ? text(x + i * w + w / 2, y + h + 18, o.below[i], 'muted') : ''}`).join('')}`
}

export interface Series { points: [number, number][]; tone?: Tone; label?: string; dots?: boolean; step?: boolean }
// curves on two axes; ticks are written as given. log puts the vertical axis on a base-10 scale.
export function plot(o: { w?: number; h?: number; x: [number, number]; y: [number, number]; xt: number[]; yt: number[]; xName: string; yName: string; series: Series[]; log?: boolean; label: string; fmt?: (n: number) => string }) {
  const w = o.w ?? 680, h = o.h ?? 300, l = 62, r = 90, t = 30, b = 46
  const v = (n: number) => (o.log ? Math.log10(n) : n)
  const X = (n: number) => l + ((n - o.x[0]) / (o.x[1] - o.x[0])) * (w - l - r), Y = (n: number) => h - b - ((v(n) - v(o.y[0])) / (v(o.y[1]) - v(o.y[0]))) * (h - t - b)
  const fmt = o.fmt ?? String
  const path = (s: Series) => s.points.map(([a, c], i) => (i && s.step ? `H${X(a).toFixed(1)}V${Y(c).toFixed(1)}` : `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(c).toFixed(1)}`)).join('')
  return svg(w, h, o.label, `${o.yt.map((n) => `<path class="grid" d="M${l} ${Y(n).toFixed(1)}H${w - r}"/>${text(l - 9, Y(n) + 5, fmt(n), 'muted', 'end')}`).join('')}${o.xt.map((n) => text(X(n), h - b + 20, fmt(n), 'muted')).join('')}${text(l, 16, o.yName, 'muted', 'start')}${text(w - r, h - 6, o.xName, 'muted', 'end')}${o.series.map((s) => { const [ex, ey] = s.points.at(-1)!; return `<path class="line ${s.tone ?? ''}" d="${path(s)}"/>${s.dots ? s.points.map(([a, c]) => `<circle class="dot ${s.tone ?? ''}" cx="${X(a).toFixed(1)}" cy="${Y(c).toFixed(1)}" r="3.5"/>`).join('') : ''}${s.label ? text(X(ex) + 9, Y(ey) + 5, s.label, s.tone ?? '', 'start') : ''}` }).join('')}`)
}

// states read one after the other: a row to scroll, that the page's script turns into
// one drawing with a way back and forth. Each frame has its own sentence.
export const frames = (list: { svg: string; text: string }[], caption: string, label: string) =>
  `<figure class="fx-fig fx-frames"><ol tabindex="0" aria-label="${esc(label)}">${list.map((f, i) => `<li>${f.svg}<p><b>${i + 1}/${list.length}</b> ${f.text}</p></li>`).join('')}</ol><figcaption>${caption}</figcaption></figure>`
