import type { Plugin, Rule, Declaration } from 'postcss'

// The light theme, derived at build time from the dark one: every colour of
// every stylesheet gets a counterpart under :root[data-theme="light"], so the
// two themes never drift apart. Dark stays the default; the choice is made by
// the header's theme button (src/page.ts) and kept in localStorage.
//
// The mapping, in HSL: greys and near-blacks are mirrored (light text becomes
// dark text, the black ground becomes an off-white one); saturated light
// colours (the cyan and violet accents, the greens and ambers of the statuses)
// keep their hue and get dark enough to read on a light ground; white veils
// become black veils, and shadows soften.

type Rgba = [number, number, number, number]

function parse(c: string): Rgba | undefined {
  let m = c.match(/^#([0-9a-f]{3,8})$/i)
  if (m) {
    let h = m[1]
    if (h.length === 3 || h.length === 4) h = [...h].map((x) => x + x).join('')
    if (h.length !== 6 && h.length !== 8) return undefined
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1]
  }
  m = c.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i)
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
    return [+m[1], +m[2], +m[3], a]
  }
  return undefined
}

function toHsl([r, g, b]: Rgba): [number, number, number] {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}

function fromHsl(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255)) as [number, number, number]
}

const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0')

export function lightColour(c: string, prop = 'color'): string {
  const rgba = parse(c)
  if (!rgba) return c
  const [h, s, l] = toHsl(rgba)
  let a = rgba[3], rgb: [number, number, number]
  if (a === 0) return c
  if (a < 1 && l > 0.85 && s < 0.25) { rgb = [10, 10, 30]; a = Math.min(1, a * 1.15) } // white veil → black veil
  else if (a < 1 && l < 0.12 && /shadow|filter/.test(prop)) { rgb = [rgba[0], rgba[1], rgba[2]]; a *= 0.35 } // shadow → softer shadow
  else if (a < 1 && l < 0.12) { rgb = [247, 247, 250]; a = Math.min(1, a * 1.6) } // dark veil (a frosted bar) → light veil
  else if (s >= 0.35 && l > 0.5) rgb = fromHsl(h, Math.min(s, 0.75), 0.34) // accent → readable on light
  else rgb = fromHsl(h, s, Math.max(0.06, Math.min(0.975, 1 - l))) // grey or dark → mirrored
  return `#${hex(rgb[0])}${hex(rgb[1])}${hex(rgb[2])}${a < 1 ? hex(a * 255) : ''}`
}

// Gradients, in the light theme: the decorative ones go. A glow (radial) is
// dropped; a sheen (linear) becomes its first colour, flat. A pattern drawn
// with hard stops (the grid's lines) stays.
function flatten(value: string): string {
  let out = '', i = 0
  for (;;) {
    const m = /(radial|linear)-gradient\(/g; m.lastIndex = i
    const hit = m.exec(value)
    if (!hit) return out + value.slice(i)
    let depth = 1, j = hit.index + hit[0].length
    while (j < value.length && depth) { if (value[j] === '(') depth++; else if (value[j] === ')') depth--; j++ }
    const inner = value.slice(hit.index + hit[0].length, j - 1)
    const hard = /\b(\d+(?:\.\d+)?px)\b[^,]*,[^,]*\b\1\b/.test(inner)
    const first = inner.match(COLOUR)?.[0] ?? '#0000'
    out += value.slice(i, hit.index) + (hard ? value.slice(hit.index, j) : hit[1] === 'radial' ? 'linear-gradient(#0000, #0000)' : `linear-gradient(${first}, ${first})`)
    i = j
  }
}

const COLOUR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g
const SCOPE = ':root[data-theme="light"]'

function scope(selector: string) {
  return selector.split(',').map((x) => {
    const sel = x.trim()
    return /^(:root|html)(?![\w-])/.test(sel) ? sel.replace(/^(:root|html)/, SCOPE) : `${SCOPE} ${sel}`
  }).join(', ')
}

// A PostCSS plugin (Vite runs it on every stylesheet): after each rule that
// sets colours, the same rule scoped to the light theme with the mapped ones.
export function lightTheme(): Plugin {
  return {
    postcssPlugin: 'devutils-light-theme',
    Once(root) {
      const rules: Rule[] = []
      root.walkRules((rule) => { const p = rule.parent; if (!(p?.type === 'atrule' && /keyframes$/.test((p as { name?: string }).name ?? '')) && !rule.selector.includes('data-theme')) rules.push(rule) })
      for (const rule of rules) {
        const light = rule.clone({ selector: scope(rule.selector) })
        let changed = false
        for (const node of [...light.nodes]) {
          if (node.type !== 'decl') { node.remove(); continue }
          const d = node as Declaration, value = d.value
          if (d.prop === 'color-scheme') { d.value = 'light'; changed = true; continue }
          // --tc, a tool's colour, is set in the HTML (style="--tc:…"): darkened where it is used
          const mapped = /url\(/.test(value) ? value : value.replace(COLOUR, (c) => lightColour(c, d.prop)).replace(/var\(--tc\)/g, 'color-mix(in oklab, var(--tc) 50%, #0a0a1e)')
          const flat = /^background(-image)?$/.test(d.prop) ? flatten(mapped) : mapped
          if (flat !== mapped) { d.value = flat; changed = true; continue }
          if (mapped === value) d.remove()
          else { d.value = mapped; changed = true }
        }
        if (changed) rule.after(light)
      }
    },
  }
}
