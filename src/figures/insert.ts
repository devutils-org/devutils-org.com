// Build time: puts an empty slot for each figure of a page's journey right under
// its phase title; src/figures/figures.ts fills it in the browser. The slot keeps
// the figure's room so the page does not jump when it arrives.
// rest 'bright' gives the figures a resting state that reads before a step lights a
// part (src/figures/figures.css); the component anatomies after the CPU use it.

export type Manifest = Record<string, { file: string; width: number; height: number }>

type Rest = 'bright'

const slot = (base: string, f: Manifest[string], rest?: Rest) =>
  `<div class="hwf" data-base="${base}" data-file="${f.file}"${rest ? ` data-rest="${rest}"` : ''}><div class="hwf-hold" style="--ar:${f.width} / ${f.height + 110}"></div></div>`

export function withFigures(html: string, manifest: Manifest, page: string, rest?: Rest) {
  const base = `/library/${page}/figures/`
  return Object.entries(manifest).reduce((out, [phase, f]) => {
    const at = out.indexOf(`id="phase-${phase}"`)
    const end = at < 0 ? -1 : out.indexOf('</h3>', at)
    return end < 0 ? out : out.slice(0, end + 5) + slot(base, f, rest) + out.slice(end + 5)
  }, html)
}

// a page's markup, by element id
export const figuresIn = (parts: Record<string, string>, manifest: Manifest, page: string, rest?: Rest) =>
  Object.fromEntries(Object.entries(parts).map(([id, html]) => [id, withFigures(html, manifest, page, rest)]))
