// The drawings of the page, by id: a card or a step names the one it shows.

import type { Lang } from '../i18n.ts'
import { cells, figure, frames, graph, plot, svg, text } from '../foundations/draw.ts'

const range = (n: number) => Array.from({ length: n + 1 }, (_, i) => i)
const line = (x1: number, y1: number, x2: number, y2: number, tone = '') => `<path class="edge ${tone}" d="M${x1} ${y1}L${x2} ${y2}"/>`

export function figures(lang: Lang): Record<string, string> {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const n = (x: number) => (lang === 'fr' ? String(x).replace('.', ',') : String(x))

  // the largest value of an array, turn by turn
  const values = [4, 7, 2, 9, 5]
  const max = values.map((_, i) => {
    const m = Math.max(...values.slice(0, i + 1))
    return {
      svg: svg(420, 110, t(`After ${i} turns, max is ${m}`, `Après ${i} tours, max vaut ${m}`),
        cells(100, 28, values, { index: true, w: 44, marks: Object.fromEntries(values.map((_, k) => [k, k === i ? 'on' : k < i ? 'done' : 'dim'] as const)) }) + text(380, 52, `max = ${m}`)),
      text: i === 0 ? t('Before any turn: max is the first value. The claim holds for one value.', 'Avant tout tour : max est la première valeur. L’énoncé est vrai pour une valeur.')
        : t(`Turn ${i}: compare with ${values[i]}. max is the largest of the first ${i + 1} values.`, `Tour ${i} : on compare avec ${values[i]}. max est la plus grande des ${i + 1} premières valeurs.`),
    }
  })

  // every value of a tiny format: 3 bits of significand, exponents 0 to 2
  const tiny = range(2).flatMap((e) => range(3).map((k) => (1 + k / 4) * 2 ** e)).concat(8)
  const fx = (v: number) => 40 + (v - 1) * 85
  const floatLine = svg(680, 110, t('Values of a tiny floating-point format from 1 to 8: the gap doubles at 2 and at 4', 'Valeurs d’un petit format flottant de 1 à 8 : l’écart double à 2 et à 4'),
    line(40, 60, 635, 60) + tiny.map((v) => `<circle class="dot" cx="${fx(v)}" cy="60" r="4.5"/>`).join('')
    + [1, 2, 4, 8].map((v) => text(fx(v), 90, v)).join('')
    + [[1.5, 0.25], [3, 0.5], [6, 1]].map(([x, g]) => text(fx(x), 34, t(`gap ${g}`, `écart ${n(g)}`), 'muted')).join(''))

  const small = graph(
    [{ id: 'A', x: 50, y: 90 }, { id: 'B', x: 170, y: 35 }, { id: 'C', x: 170, y: 145 }, { id: 'D', x: 310, y: 35 }, { id: 'E', x: 310, y: 145 }],
    [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'E']].map(([from, to]) => ({ from, to, plain: true, tone: (from === 'A' && to === 'C') || (from === 'C' && to === 'E') ? 'on' as const : '' as const })))

  // the tasks of a frame: durations, then the topological order found by tasks.py
  const names: Record<string, [string, number, number, number]> = {
    input: [t('input', 'entrée'), 1, 60, 60], layout: [t('layout', 'page'), 4, 215, 45], text: [t('text', 'texte'), 2, 215, 150],
    draw: [t('draw', 'dessin'), 5, 375, 90], audio: [t('audio', 'son'), 3, 375, 190], show: [t('show', 'affich.'), 1, 540, 130],
  }
  const arrows = [['input', 'layout'], ['input', 'text'], ['layout', 'draw'], ['text', 'draw'], ['draw', 'show'], ['audio', 'show']]
  const tasks = (done: string[], on: string[], critical = false) => svg(610, 235, t('Dependencies between six tasks', 'Dépendances entre six tâches'),
    graph(Object.entries(names).map(([id, [label, , x, y]]) => ({ id, x, y, label, r: 32, tone: on.includes(id) ? 'on' as const : done.includes(id) ? 'done' as const : '' as const })),
      arrows.map(([from, to]) => ({ from, to, tone: critical && on.includes(from) && on.includes(to) ? 'on' as const : '' as const })))
    + Object.values(names).map(([, d, x, y]) => text(x + 32, y + (y > 140 ? 34 : -24), `${d} ms`, 'muted', 'start')).join(''))
  const order = ['input', 'audio', 'layout', 'text', 'draw', 'show']
  const why = [
    t('Input and audio wait for nothing. Take input.', 'L’entrée et le son n’attendent rien. On prend l’entrée.'),
    t('Layout and text are now free. Audio was free before them.', 'La page et le texte sont libres. Le son l’était avant eux.'),
    t('Layout, then text: neither waits for the other.', 'La page, puis le texte : aucun n’attend l’autre.'),
    t('Text is done next. Drawing had to wait for both.', 'Le texte vient ensuite. Le dessin devait attendre les deux.'),
    t('Drawing is free. Show still waits for it.', 'Le dessin est libre. L’affichage l’attend encore.'),
    t('Show comes last. Every arrow goes forward in this list.', 'L’affichage vient en dernier. Toutes les flèches vont vers l’avant dans cette liste.'),
  ]
  const taskFrames = [...order.map((id, i) => ({ svg: tasks(order.slice(0, i), [id]), text: why[i] })),
    { svg: tasks([], ['input', 'layout', 'draw', 'show'], true), text: t('The longest chain: 1 + 4 + 5 + 1 = 11 ms, out of 16 ms of work.', 'La plus longue chaîne : 1 + 4 + 5 + 1 = 11 ms, sur 16 ms de travail.') }]

  // a unit square before and after (x, y) → (x + y, y)
  const grid = (x0: number, f: (x: number, y: number) => [number, number], label: string) => {
    const p = (x: number, y: number) => { const [a, b] = f(x, y); return `${x0 + a * 55} ${130 - b * 55}` }
    return range(2).map((k) => `<path class="grid" d="M${p(k, 0)}L${p(k, 2)}M${p(0, k)}L${p(2, k)}"/>`).join('')
      + `<path class="cell on" d="M${p(0, 0)}L${p(1, 0)}L${p(1, 1)}L${p(0, 1)}z"/>` + text(x0 + 55, 160, label, 'muted')
  }
  const shear = svg(560, 175, t('A square grid, then the same grid slanted', 'Une grille carrée, puis la même grille penchée'),
    grid(60, (x, y) => [x, y], t('before', 'avant')) + grid(300, (x, y) => [x + y, y], t('after', 'après')))

  // 100,000 requests, split by fault and by alarm
  const box = (x: number, y: number, w: number, a: string, b: string, tone = '') => `<rect class="cell ${tone}" x="${x}" y="${y}" width="${w}" height="50"/>${text(x + w / 2, y + 21, a)}${text(x + w / 2, y + 40, b, 'muted')}`
  const big = (x: number) => x.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')
  const bayes = svg(640, 270, t('Of 100,000 requests, 2,097 raise an alarm and 99 of these have a fault', 'Sur 100 000 requêtes, 2 097 déclenchent une alarme et 99 d’entre elles ont une panne'),
    line(320, 60, 160, 105) + line(320, 60, 480, 105) + line(160, 155, 85, 200) + line(160, 155, 235, 200) + line(480, 155, 405, 200) + line(480, 155, 555, 200)
    + box(240, 10, 160, big(100000), t('requests', 'requêtes')) + box(90, 105, 140, '100', t('with a fault', 'en panne')) + box(410, 105, 140, big(99900), t('fine', 'saines'))
    + box(20, 200, 130, '99', t('alarm', 'alarme'), 'on') + box(170, 200, 130, '1', t('silence', 'silence')) + box(340, 200, 130, big(1998), t('alarm', 'alarme'), 'warn') + box(490, 200, 130, big(97902), t('silence', 'silence')))

  const arrivalsAt = (() => {
    // a small fixed generator (Park and Miller), so that the drawing never changes
    let s = 20261, at = 0
    const out: number[] = []
    for (;;) { s = (s * 48271) % 2147483647; at -= Math.log(s / 2147483647) * 2; if (at >= 60) return out; out.push(at) }
  })()
  const ticks = (y: number, list: number[], name: string) => text(20, y - 24, name, 'muted', 'start') + line(20, y, 660, y) + list.map((a) => line(+(20 + a * 10.6).toFixed(1), y - 15, +(20 + a * 10.6).toFixed(1), y, 'on')).join('')
  const arrivals = svg(680, 160, t('Arrivals at random form clusters and gaps; regular arrivals do not', 'Des arrivées au hasard forment des paquets et des trous ; des arrivées régulières, non'),
    ticks(55, arrivalsAt, t(`At random, 0.5 per ms on average: ${arrivalsAt.length} in 60 ms`, `Au hasard, 0,5 par ms en moyenne : ${arrivalsAt.length} en 60 ms`)) + ticks(130, range(29).map((i) => i * 2 + 1), t('Regular, 0.5 per ms: 30 in 60 ms', 'Régulières, 0,5 par ms : 30 en 60 ms')))

  const tail = (x: number) => 0.8 * Math.exp(-0.2 * x) * 100
  const mark = (x: number, label: string): { points: [number, number][]; tone: 'warn'; label: string } => ({ points: [[x, 0.05], [x, tail(x) * 1.7]], tone: 'warn', label })

  // what latency.py found, next to the true values
  const rows: [string, number, number, number, number, number | null][] = [['p50, 1 000', 2.4, 2.4, 2, 2.7, 0], ['p50, 10 000', 2.4, 2.3, 2.2, 2.4, 0], ['p99, 1 000', 21.9, 19.2, 17.6, 27.3, 0], ['p99, 10 000', 21.9, 22.7, 21.3, 24.4, 0], ['p99.9, 1 000', 33.4, 33.9, 26.7, 42, null], ['p99.9, 10 000', 33.4, 33.4, 31.1, 37.8, 0]]
  const ix = (v: number) => 140 + v * 11.5
  const intervals = svg(680, 270, t('Intervals of the median, p99 and p99.9 with 1,000 and 10,000 waits', 'Intervalles de la médiane, du p99 et du p99.9 avec 1 000 et 10 000 attentes'),
    [0, 10, 20, 30, 40].map((v) => `<path class="grid" d="M${ix(v)} 12V228"/>${text(ix(v), 248, v, 'muted')}`).join('') + text(660, 248, 'ms', 'muted', 'end')
    + rows.map(([name, truth, found, lo, hi, closed], i) => { const y = 32 + i * 36; return text(130, y + 5, lang === 'fr' ? name : name.replace(' 000', ',000'), 'muted', 'end') + `<path class="line on" d="M${ix(lo)} ${y}H${ix(hi)}"/>` + (closed === null ? text(ix(hi) + 6, y + 5, t('no upper bound', 'sans borne'), 'muted', 'start') : '') + `<circle class="dot on" cx="${ix(found)}" cy="${y}" r="4.5"/><path class="line warn" d="M${ix(truth)} ${y - 11}V${y + 11}"/>` }).join(''))

  const steps: [number, number][] = [[4, 2]]
  while (steps.length < 9) { const [x, y] = steps.at(-1)!; steps.push([x * 0.8, y * 0.4]) }
  const gx = (x: number) => +(300 + x * 58).toFixed(1), gy = (y: number) => +(150 - y * 58).toFixed(1)
  const descent = svg(600, 300, t('Level lines of x² + 3y² and eight steps of descent from (4, 2)', 'Lignes de niveau de x² + 3y² et huit pas de descente depuis (4, 2)'),
    [2, 6, 12.16, 18].map((f) => `<ellipse class="ring" cx="300" cy="150" rx="${(Math.sqrt(f) * 58).toFixed(1)}" ry="${(Math.sqrt(f / 3) * 58).toFixed(1)}"/>`).join('')
    + `<path class="line on" d="M${steps.map(([x, y]) => `${gx(x)} ${gy(y)}`).join('L')}"/>` + steps.map(([x, y]) => `<circle class="dot on" cx="${gx(x)}" cy="${gy(y)}" r="4"/>`).join('')
    + text(gx(4), gy(2) - 12, '(4, 2), f = 28', '', 'middle') + `<circle class="dot warn" cx="300" cy="150" r="4"/>` + text(300, 174, t('minimum', 'minimum'), 'muted'))

  const points: [string, number, number, boolean][] = [['A', 3, 90, true], ['B', 4, 60, true], ['C', 6, 35, true], ['D', 7, 50, false], ['E', 10, 30, true]]
  const front: [number, number][] = points.filter((p) => p[3]).map((p) => [p[1], p[2]])

  const leaf = (x: number, y: number, a: string, b: string) => `<rect class="cell on" x="${x - 52}" y="${y - 17}" width="104" height="46"/>${text(x, y + 2, a)}${text(x, y + 21, b, 'muted')}`
  const huffman = svg(600, 330, t('Huffman tree: run 0, wait 10, disk 110, stop 111', 'Arbre de Huffman : exécution 0, attente 10, disque 110, arrêt 111'),
    graph([{ id: 'r', x: 190, y: 32, label: '1', r: 22 }, { id: 'a', x: 300, y: 112, label: n(0.5), r: 22 }, { id: 'b', x: 410, y: 192, label: n(0.25), r: 22 },
      { id: 'w', x: 80, y: 104, r: 1, label: ' ' }, { id: 'x', x: 190, y: 184, r: 1, label: ' ' }, { id: 'y', x: 300, y: 264, r: 1, label: ' ' }, { id: 'z', x: 520, y: 264, r: 1, label: ' ' }],
    [{ from: 'r', to: 'w', label: '0', bend: -1 }, { from: 'r', to: 'a', label: '1', bend: -1 }, { from: 'a', to: 'x', label: '0', bend: -1 }, { from: 'a', to: 'b', label: '1', bend: -1 }, { from: 'b', to: 'y', label: '0', bend: -1 }, { from: 'b', to: 'z', label: '1', bend: -1 }].map((e) => ({ ...e, plain: true })))
    + leaf(80, 122, t('run', 'exécution'), `${n(0.5)} → 0`) + leaf(190, 202, t('wait', 'attente'), `${n(0.25)} → 10`) + leaf(300, 282, t('disk', 'disque'), `${n(0.125)} → 110`) + leaf(520, 282, t('stop', 'arrêt'), `${n(0.125)} → 111`))

  const curve = range(95).map((i): [number, number] => [i, i / (100 - i)])
  return {
    'max-frames': frames(max, t('Finding the largest value. What is true at each turn is the statement proved by induction.', 'Chercher la plus grande valeur. Ce qui est vrai à chaque tour est l’énoncé prouvé par récurrence.'), t('The array, turn by turn', 'Le tableau, tour après tour')),
    'float-line': figure(floatLine, t('All the values between 1 and 8 of a tiny format with a 3-bit significand. A result that falls between two points moves to the nearest.', 'Toutes les valeurs entre 1 et 8 d’un petit format à 3 bits de mantisse. Un résultat qui tombe entre deux points va au plus proche.')),
    'small-graph': figure(svg(360, 180, t('An undirected graph with five vertices and six edges', 'Un graphe non orienté à cinq sommets et six arêtes'), small), t('Five vertices, six edges. In colour, the shortest path from A to E.', 'Cinq sommets, six arêtes. En couleur, le plus court chemin de A à E.')),
    'task-frames': frames(taskFrames, t('A topological order built task by task, then the longest chain.', 'Un ordre topologique construit tâche par tâche, puis la plus longue chaîne.'), t('The order, task after task', 'L’ordre, tâche après tâche')),
    shear: figure(shear, t('The matrix with rows (1, 1) and (0, 1): the first basis vector stays, the second leans. Lines stay straight and evenly spaced.', 'La matrice de lignes (1, 1) et (0, 1) : le premier vecteur de base reste, le second penche. Les droites restent droites et régulièrement espacées.')),
    bayes: figure(bayes, t('Counting instead of multiplying: of the 99 + 1,998 alarms, 99 are real.', 'Compter au lieu de multiplier : sur 99 + 1 998 alarmes, 99 sont vraies.')),
    arrivals: figure(arrivals, t('Same average rate, two very different lives for a queue (illustrative draw).', 'Même cadence moyenne, deux vies très différentes pour une file (tirage illustratif).')),
    'wait-tail': figure(plot({ x: [0, 40], y: [0.05, 100], xt: [0, 10, 20, 30, 40], yt: [0.1, 1, 10, 100], log: true, xName: t('wait t, in ms', 'attente t, en ms'), yName: t('% of tasks that wait longer than t', '% des tâches qui attendent plus de t'), fmt: n,
      label: t('Share of waits longer than t: median 2.4 ms, p99 21.9 ms, p99.9 33.4 ms', 'Part des attentes plus longues que t : médiane 2,4 ms, p99 21,9 ms, p99.9 33,4 ms'),
      series: [{ points: range(74).map((i) => [i / 2, tail(i / 2)]), tone: 'on' }, mark(2.35, t('median 2.4', 'médiane 2,4')), mark(21.9, `p99 ${n(21.9)}`), mark(33.4, `p99.9 ${n(33.4)}`)] }),
    t('Exact curve for the simulated queue (M/M/1, 0.8 tasks per ms, 1 ms of service). The vertical scale is logarithmic: each step down is ten times rarer.', 'Courbe exacte de la file simulée (M/M/1, 0,8 tâche par ms, 1 ms de service). L’échelle verticale est logarithmique : chaque cran vers le bas est dix fois plus rare.')),
    intervals: figure(intervals, t('Simulated waits: the dot is the value found, the bar its 95% interval, the upright mark the true value. The higher the quantile, the more data it takes.', 'Attentes simulées : le point est la valeur trouvée, la barre son intervalle à 95 %, le trait vertical la vraie valeur. Plus le quantile est haut, plus il faut de données.')),
    descent: figure(descent, t('Eight steps with a rate of 0.1. The path first drops the steep direction, then creeps along the flat one.', 'Huit pas avec un taux de 0,1. Le chemin descend d’abord la direction raide, puis avance lentement le long de la plate.')),
    pareto: figure(plot({ x: [2, 11], y: [20, 100], xt: [2, 4, 6, 8, 10], yt: [20, 40, 60, 80, 100], xName: t('latency, in ms', 'latence, en ms'), yName: t('power, in W', 'puissance, en W'), label: t('Five settings: A, B, C and E form the front, C dominates D', 'Cinq réglages : A, B, C et E forment le front, C domine D'),
      series: [{ points: front, tone: 'on', step: true }, ...points.map((p) => ({ points: [[p[1], p[2]]] as [number, number][], tone: p[3] ? 'on' as const : 'warn' as const, dots: true })), ...points.map((p) => ({ points: [[p[1], p[2] + 5]] as [number, number][], label: p[0] }))] }),
    t('Invented settings. The line bounds what the front dominates: D lies above it, beaten by C on both sides.', 'Réglages inventés. La ligne borde ce que le front domine : D est au-dessus, battu par C des deux côtés.')),
    huffman: figure(huffman, t('The code of a symbol is read from the root down. No code begins another, since symbols sit only at the leaves.', 'Le code d’un symbole se lit depuis la racine. Aucun code n’en commence un autre, puisque les symboles sont seulement aux feuilles.')),
    'queue-curve': figure(plot({ x: [0, 100], y: [0, 20], xt: [0, 20, 40, 60, 80, 100], yt: [0, 5, 10, 15, 20], xName: t('utilization, in %', 'utilisation, en %'), yName: t('mean wait, in service times', 'attente moyenne, en durées de service'), label: t('Mean wait of an M/M/1 queue against utilization, formula and simulation', 'Attente moyenne d’une file M/M/1 selon l’utilisation, formule et simulation'),
      series: [{ points: curve, tone: 'on', label: t('formula', 'formule') }, ...[[50, 1], [70, 2.31], [80, 3.95], [90, 8.87], [95, 19.85]].map((p) => ({ points: [p] as [number, number][], tone: 'warn' as const, dots: true }))] }),
    t('Line: u / (1 − u). Dots: a million simulated tasks each. The curve is flat for a long time, then climbs without limit.', 'Ligne : u / (1 − u). Points : un million de tâches simulées chacun. La courbe reste longtemps plate, puis monte sans limite.')),
  }
}
