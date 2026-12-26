// The drawings of the algorithms page. The states of the heap, the trie, the searches, the
// table, the buddies and the schedules are computed here, by the same methods as the programs
// of public/library/algorithms/files; the traversal curve holds the medians of bench/summary.txt.

import type { Lang } from '../i18n.ts'
import { cells, figure, frames, graph, plot, svg, text, type Edge, type Node, type Tone } from '../foundations/draw.ts'

export function figures(lang: Lang): Record<string, string> {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const num = (n: number) => (lang === 'fr' ? String(n).replace('.', ',') : String(n))

  function growth() {
    const xs = [10, 20, 40, 60, 80, 100]
    const s = (f: (n: number) => number, label: string, tone: Tone = '') => ({ points: xs.map((n) => [n, f(n)] as [number, number]), label, tone })
    return figure(plot({
      x: [10, 100], y: [1, 100000], xt: [10, 40, 70, 100], yt: [1, 10, 100, 1000, 10000, 100000], log: true, h: 320,
      xName: t('n, number of items', 'n, nombre d’éléments'), yName: t('operations', 'opérations'),
      series: [s(Math.log2, 'log₂ n'), s((n) => n, 'n'), s((n) => n * Math.log2(n), 'n log₂ n', 'done'), s((n) => n * n, 'n²', 'on'), { points: [[10, 1024], [12, 4096], [14, 16384], [16.6, 99000]], label: '2ⁿ', tone: 'warn' }],
      label: t('Growth of log n, n, n log n, n squared and 2 to the n', 'Croissance de log n, n, n log n, n au carré et 2 puissance n'),
    }), t('Operations against size; each line of the scale is ten times the one below.', 'Opérations selon la taille ; chaque trait de l’échelle vaut dix fois celui du dessous.'))
  }

  function ring() {
    const C = 4
    const state = (head: number, tail: number, items: Record<number, string>, said: string) => {
      const row = Array.from({ length: C }, (_, i) => items[i] ?? '')
      const marks: Record<number, Tone> = {}
      for (let k = head; k < tail; k++) marks[k % C] = 'done'
      return { svg: svg(400, 130, said, cells(110, 34, row, { size: 44, marks, index: true }) + text(110, 116, `head = ${head}`, 'muted', 'start') + text(286, 116, `tail = ${tail}`, 'muted', 'end')), text: said }
    }
    return frames([
      state(0, 0, {}, t('Empty: head and tail are equal.', 'Vide : head et tail sont égaux.')),
      state(0, 3, { 0: 'a', 1: 'b', 2: 'c' }, t('Put a, b, c: numbers 0, 1, 2.', 'Mettre a, b, c : numéros 0, 1, 2.')),
      state(1, 3, { 1: 'b', 2: 'c' }, t('Take: a comes out, slot 0 is free.', 'Prendre : a sort, la case 0 est libre.')),
      state(1, 5, { 0: 'e', 1: 'b', 2: 'c', 3: 'd' }, t('Put d, then e. Number 4 goes to slot 4 mod 4 = 0. Full: 5 − 1 = 4.', 'Mettre d, puis e. Le numéro 4 va dans la case 4 mod 4 = 0. Pleine : 5 − 1 = 4.')),
      state(2, 5, { 0: 'e', 2: 'c', 3: 'd' }, t('Take: b, the oldest.', 'Prendre : b, le plus ancien.')),
    ], t('A ring buffer of four slots.', 'Un tampon circulaire de quatre cases.'), t('States of the ring buffer', 'États du tampon circulaire'))
  }

  function rotation() {
    const side = (dx: number, top: string, topAt: [number, number], low: string, lowAt: [number, number], subs: [string, number, number, string][]) => {
      const n: Node[] = [{ id: top, x: dx + topAt[0], y: topAt[1], tone: 'on' }, { id: low, x: dx + lowAt[0], y: lowAt[1] }, ...subs.map(([id, x, y]) => ({ id, x: dx + x, y, tone: 'dim' as Tone, r: 17 }))]
      return graph(n, [{ from: top, to: low, plain: true }, ...subs.map(([id, , , p]) => ({ from: p, to: id, plain: true }))])
    }
    return figure(svg(620, 230, t('A right rotation: x goes up, y goes down, B changes parent', 'Une rotation à droite : x monte, y descend, B change de parent'),
      side(0, 'y', [170, 34], 'x', [100, 104], [['A', 50, 180, 'x'], ['B', 150, 180, 'x'], ['C', 235, 104, 'y']]) + text(310, 110, '→') + text(310, 134, 'rotation', 'muted') +
      side(360, 'x', [90, 34], 'y', [160, 104], [['A', 25, 104, 'x'], ['B', 110, 180, 'y'], ['C', 210, 180, 'y']])),
    t('A rotation: A, B and C are whole subtrees. From left to right the order stays A, x, B, y, C.', 'Une rotation : A, B et C sont des sous-arbres entiers. De gauche à droite, l’ordre reste A, x, B, y, C.'))
  }

  function heap() {
    const at = [[200, 30], [110, 95], [290, 95], [65, 160], [155, 160], [245, 160], [335, 160]]
    const draw = (a: number[], i: number, said: string) => {
      const nodes = a.map((v, k) => ({ id: String(k), label: String(v), x: at[k][0], y: at[k][1], tone: (k === i ? 'on' : '') as Tone }))
      const edges = a.slice(1).map((_, k) => ({ from: String(k >> 1), to: String(k + 1), plain: true }))
      return { svg: svg(400, 262, said, graph(nodes, edges) + cells(74, 218, a, { size: 36, marks: { [i]: 'on' }, index: true })), text: said }
    }
    const a = [3, 5, 4, 9, 6, 8, 2]
    const list = [draw([...a], 6, t('2 is placed at the end, slot 6. Its parent is slot (6 − 1) / 2 = 2, which holds 4.', '2 est posé à la fin, case 6. Son parent est la case (6 − 1) / 2 = 2, qui contient 4.'))]
    for (let i = 6; i > 0 && a[(i - 1) >> 1] > a[i];) {
      const p = (i - 1) >> 1, was = a[p]
      ;[a[i], a[p]] = [a[p], a[i]]
      i = p
      list.push(draw([...a], i, t(`2 is smaller than ${was}: swap. ${i ? 'It goes on from slot 2.' : 'It is at the top: done, in two swaps.'}`, `2 est plus petit que ${was} : échange. ${i ? 'Il continue depuis la case 2.' : 'Il est en haut : fini, en deux échanges.'}`)))
    }
    return frames(list, t('Adding 2 to a heap: the tree, and the array that really holds it.', 'Ajouter 2 à un tas : l’arbre, et le tableau qui le contient vraiment.'), t('Steps of the insertion', 'Étapes de l’insertion'))
  }

  function trie() {
    const rules: Record<string, string> = { 1: 'A', 10: 'B', 101: 'C', '01': 'D' }
    const pos: Record<string, [number, number]> = { '': [200, 30], 0: [110, 95], 1: [290, 95], '01': [155, 160], 10: [245, 160], 101: [290, 225] }
    const draw = (path: string, stop: boolean, said: string) => {
      const nodes = Object.entries(pos).map(([w, [x, y]]) => ({ id: w || 'root', label: rules[w] ?? '·', x, y, tone: (w === path ? 'on' : path.startsWith(w) ? 'done' : '') as Tone }))
      const edges = Object.keys(pos).filter(Boolean).map((w) => ({ from: w.slice(0, -1) || 'root', to: w, label: w.at(-1)!, bend: w.at(-1) === '0' ? 1 : -1, tone: (path.startsWith(w) ? 'on' : '') as Tone }))
      return { svg: svg(400, 262, said, graph(nodes, edges) + (stop ? text(208, 212, '0 ?', 'warn') : '')), text: said }
    }
    return frames([
      draw('', false, t('Address 1001. Start at the root; no rule met yet.', 'Adresse 1001. Départ à la racine ; aucune règle rencontrée.')),
      draw('1', false, t('Bit 1: rule A. Remember it.', 'Bit 1 : règle A. On la retient.')),
      draw('10', false, t('Bit 0: rule B, more precise. Remember it instead.', 'Bit 0 : règle B, plus précise. On la retient à la place.')),
      draw('10', true, t('Next bit, 0: no child. The answer is B, the longest rule that matches.', 'Bit suivant, 0 : pas d’enfant. La réponse est B, la plus longue règle qui convient.')),
    ], t('Rules 1 → A, 10 → B, 101 → C, 01 → D, and the search for 1001.', 'Règles 1 → A, 10 → B, 101 → C, 01 → D, et la recherche de 1001.'), t('Steps of the search', 'Étapes de la recherche'))
  }

  function decision() {
    const q = (id: string, x: number, y: number, label: string): Node => ({ id, x, y, label, r: 27 })
    const leaf = (x: number, y: number, s: string) => cells(x - 33, y, s.split(''), { size: 22, marks: { 0: 'done', 1: 'done', 2: 'done' } })
    const nodes = [q('r', 330, 36, 'a<b'), q('l', 180, 112, 'b<c'), q('g', 480, 112, 'a<c'), q('ll', 270, 190, 'a<c'), q('gg', 570, 190, 'b<c')]
    const stop = (id: string, x: number, y: number): Node => ({ id, x, y, label: '', r: 1 })
    const ends: [string, number, number, string, string, boolean][] = [['l', 90, 182, 'abc', 'e1', true], ['ll', 215, 262, 'acb', 'e2', true], ['ll', 325, 262, 'cab', 'e3', false], ['g', 390, 182, 'bac', 'e4', true], ['gg', 515, 262, 'bca', 'e5', true], ['gg', 625, 262, 'cba', 'e6', false]]
    const yes = t('yes', 'oui'), no = t('no', 'non')
    const edges: Edge[] = [{ from: 'r', to: 'l', label: yes, bend: 1, plain: true }, { from: 'r', to: 'g', label: no, bend: -1, plain: true }, { from: 'l', to: 'll', label: no, bend: -1, plain: true }, { from: 'g', to: 'gg', label: no, bend: -1, plain: true }, ...ends.map(([from, , , , to, y]) => ({ from, to, label: y ? yes : no, bend: y ? 1 : -1, plain: true }))]
    return figure(svg(680, 296, t('Tree of the comparisons that sort three values: six leaves, three levels', 'Arbre des comparaisons qui trient trois valeurs : six feuilles, trois niveaux'),
      graph([...nodes, ...ends.map(([, x, y, , id]) => stop(id, x, y))], edges) + ends.map(([, x, y, s]) => leaf(x, y, s)).join('')),
    t('Every way of sorting a, b, c by comparisons: 6 orders, so 6 leaves, so at least 3 levels.', 'Trier a, b, c par comparaisons : 6 ordres, donc 6 feuilles, donc au moins 3 niveaux.'))
  }

  function traversal() {
    const next: Record<string, string[]> = { A: ['B', 'C'], B: ['D'], C: ['D', 'E'], D: ['F'], E: ['F'], F: [] }
    const pos: Record<string, [number, number]> = { A: [50, 90], B: [140, 40], C: [140, 140], D: [235, 40], E: [235, 140], F: [325, 90] }
    const run = (stack: boolean) => {
      const wait = ['A'], seen = new Set(stack ? [] : ['A']), order: string[] = [], out: { order: string[]; wait: string[] }[] = []
      while (wait.length) {
        const n = stack ? wait.pop()! : wait.shift()!
        if (stack && seen.has(n)) continue
        seen.add(n); order.push(n)
        for (const m of stack ? [...next[n]].reverse() : next[n]) if (!seen.has(m)) { wait.push(m); if (!stack) seen.add(m) }
        out.push({ order: [...order], wait: [...wait] })
      }
      return out
    }
    const b = run(false), d = run(true)
    const draw = (o: { order: string[]; wait: string[] }, y: number, name: string, kind: string) => {
      const now = o.order.at(-1)
      const nodes = Object.entries(pos).map(([id, [x, py]]) => ({ id, x, y: py + y, tone: (id === now ? 'on' : o.order.includes(id) ? 'done' : o.wait.includes(id) ? '' : 'dim') as Tone }))
      return text(14, y + 6, name, '', 'start') + graph(nodes, Object.entries(next).flatMap(([from, l]) => l.map((to) => ({ from, to })))) + text(14, y + 188, `${t('visited', 'visités')}: ${o.order.join(' ')}`.replace(':', t(':', ' :')), 'muted', 'start') + text(360, y + 188, `${kind}${t(':', ' :')} ${o.wait.join(' ') || '∅'}`, 'muted', 'end')
    }
    return frames(b.map((_, i) => {
      const x = b[i].order.at(-1), y = d[i].order.at(-1)
      const said = x === y ? t(`Both visit ${x}.`, `Les deux visitent ${x}.`) : t(`Breadth-first visits ${x}, depth-first ${y}.`, `La largeur visite ${x}, la profondeur ${y}.`)
      return { svg: svg(375, 420, said, draw(b[i], 14, t('Breadth: a queue', 'Largeur : une file'), t('queue', 'file')) + draw(d[i], 224, t('Depth: a stack', 'Profondeur : une pile'), t('stack', 'pile'))), text: said }
    }), t('The same graph with a queue and with a stack. The stack may hold a node twice; it is skipped the second time.', 'Le même graphe avec une file et avec une pile. La pile peut contenir un nœud deux fois ; on le saute la seconde fois.'), t('Steps of the two searches', 'Étapes des deux parcours'))
  }

  function dag() {
    const n = (id: string, x: number, y: number, label: string, wait: number): Node => ({ id, x, y, label, r: 34, tone: wait ? '' : 'done' })
    const nodes = [n('d', 60, 110, t('data', 'données'), 0), n('a', 220, 40, t('chart 1', 'graph. 1'), 1), n('b', 220, 110, '', 1), n('c', 220, 180, '', 1), n('r', 390, 110, t('report', 'rapport'), 3), n('m', 540, 110, t('mail', 'envoi'), 1)]
    nodes[1].r = nodes[2].r = nodes[3].r = 31
    nodes[2].label = t('chart 2', 'graph. 2'); nodes[3].label = t('chart 3', 'graph. 3')
    const waits: [number, number, number][] = [[60, 164, 0], [274, 34, 1], [274, 96, 1], [274, 206, 1], [390, 164, 3], [540, 164, 1]]
    return figure(svg(620, 230, t('Tasks and what they wait for: data, three charts, a report, a mail', 'Des tâches et ce qu’elles attendent : données, trois graphiques, un rapport, un envoi'),
      graph(nodes, [['d', 'a'], ['d', 'b'], ['d', 'c'], ['a', 'r'], ['b', 'r'], ['c', 'r'], ['r', 'm']].map(([from, to]) => ({ from, to }))) + waits.map(([x, y, w]) => text(x, y, w, 'muted')).join('')),
    t('The number beside each task says how many it waits for. Only the one at 0 is ready. When it ends, the three charts fall to 0 together and can run in parallel.', 'Le nombre à côté de chaque tâche dit combien elle en attend. Seule celle à 0 est prête. Quand elle finit, les trois graphiques tombent à 0 ensemble et peuvent tourner en parallèle.'))
  }

  function flow() {
    const nodes: Node[] = [{ id: 's', x: 80, y: 120, tone: 'on' }, { id: 'a', x: 250, y: 50, tone: 'on' }, { id: 'b', x: 250, y: 190 }, { id: 't', x: 420, y: 120 }]
    return figure(svg(500, 240, t('A network of five links and its smallest cut, which separates s and a from b and t', 'Un réseau de cinq liens et sa plus petite coupe, qui sépare s et a de b et t'),
      graph(nodes, [{ from: 's', to: 'a', label: '3 / 4', bend: -8 }, { from: 's', to: 'b', label: '3 / 3', tone: 'warn', bend: 8 }, { from: 'a', to: 't', label: '2 / 2', tone: 'warn', bend: -8 }, { from: 'a', to: 'b', tone: 'warn' }, { from: 'b', to: 't', label: '4 / 5', bend: 8 }]) + text(260, 125, '1 / 1', 'muted', 'start')),
    t('Flow / capacity on each link: 6 in all. The three full links that leave {s, a} add up to 3 + 2 + 1 = 6: no one can do better.', 'Flot / capacité sur chaque lien : 6 en tout. Les trois liens pleins qui sortent de {s, a} totalisent 3 + 2 + 1 = 6 : personne ne peut faire mieux.'))
  }

  function table() {
    const tasks: [number, number][] = [[3, 6], [4, 7], [5, 8]], T = 9
    const rows = [Array<number>(T + 1).fill(0)]
    for (const [w, v] of tasks) rows.push(rows.at(-1)!.map((up, h) => (h >= w ? Math.max(up, rows.at(-1)![h - w] + v) : up)))
    const names = [t('no task', 'aucune'), ...tasks.map(([w, v]) => `${w} h → ${v}`)]
    const draw = (upto: number, marks: Record<number, Record<number, Tone>>, said: string) => ({
      svg: svg(520, 200, said, rows.map((r, i) => cells(110, 34 + i * 38, i <= upto ? r : r.map(() => ''), { size: 38, marks: marks[i], index: i === 0, name: names[i] })).join('')), text: said,
    })
    return frames([
      draw(0, {}, t('Columns: hours available, from 0 to 9. Without any task, the value is 0.', 'Colonnes : heures disponibles, de 0 à 9. Sans aucune tâche, la valeur est 0.')),
      draw(1, { 1: Object.fromEntries([3, 4, 5, 6, 7, 8, 9].map((i) => [i, 'done' as Tone])) }, t('First task: worth 6 as soon as there are 3 hours.', 'Première tâche : elle vaut 6 dès qu’il y a 3 heures.')),
      draw(2, { 1: { 3: 'done', 7: 'done' }, 2: { 7: 'on' } }, t('Second one, 7 hours: leave it (6, just above) or take it (7 + 6, the value for 3 hours). The larger is 13.', 'Deuxième, 7 heures : la laisser (6, juste au-dessus) ou la prendre (7 + 6, la valeur pour 3 heures). Le plus grand est 13.')),
      draw(3, { 2: { 4: 'done', 9: 'done' }, 3: { 9: 'on' } }, t('Third one, 9 hours: leave it (13) or take it (8 + 7, the value for 4 hours). Answer: 15.', 'Troisième, 9 heures : la laisser (13) ou la prendre (8 + 7, la valeur pour 4 heures). Réponse : 15.')),
      draw(3, { 3: { 9: 'on' }, 2: { 4: 'on' }, 1: { 0: 'on' } }, t('Going back up: 15 comes from taking the third, then 7 from taking the second. The first is left out.', 'En remontant : 15 vient de la troisième prise, puis 7 de la deuxième prise. La première est laissée.')),
    ], t('Tasks of 3, 4 and 5 hours worth 6, 7 and 8, with 9 hours available.', 'Tâches de 3, 4 et 5 heures valant 6, 7 et 8, avec 9 heures disponibles.'), t('Filling the table', 'Remplissage du tableau'))
  }

  function buddy() {
    const U = 25
    const draw = (blocks: [number, number, boolean][], said: string) => ({
      svg: svg(440, 104, said, blocks.map(([start, size, used]) => `<rect class="cell ${used ? 'on' : ''}" x="${20 + start * U}" y="30" width="${size * U}" height="40"/>${text(20 + (start + size / 2) * U, 55, size)}${text(20 + start * U + 2, 90, start, 'muted', 'start')}`).join('')), text: said,
    })
    return frames([
      draw([[0, 16, false]], t('16 free pages in a single block.', '16 pages libres en un seul bloc.')),
      draw([[0, 2, true], [2, 2, false], [4, 4, false], [8, 8, false]], t('Asking for 2: cut 16 into 8 + 8, then 8 into 4 + 4, then 4 into 2 + 2.', 'On en demande 2 : couper 16 en 8 + 8, puis 8 en 4 + 4, puis 4 en 2 + 2.')),
      draw([[0, 2, true], [2, 2, false], [4, 4, true], [8, 8, false]], t('Asking for 4: a free block of 4 is there, nothing to cut.', 'On en demande 4 : un bloc libre de 4 existe, rien à couper.')),
      draw([[0, 4, false], [4, 4, true], [8, 8, false]], t('The 2 come back: their buddy at 2 is free, they join into 4. The buddy at 4 is in use: stop.', 'Les 2 reviennent : leur jumeau en 2 est libre, ils se recollent en 4. Le jumeau en 4 est occupé : on s’arrête.')),
      draw([[0, 16, false]], t('The 4 come back: 4 + 4 = 8, then 8 + 8 = 16. Everything is whole again.', 'Les 4 reviennent : 4 + 4 = 8, puis 8 + 8 = 16. Tout est recollé.')),
    ], t('A buddy allocator over 16 pages. In colour, the blocks in use; below, where each one starts.', 'Un allocateur buddy sur 16 pages. En couleur, les blocs occupés ; dessous, le début de chacun.'), t('States of memory', 'États de la mémoire'))
  }

  function aba() {
    const draw = (stack: string[], held: string[], seen: string, said: string, bad?: string) => {
      const nodes = stack.map((id, i) => ({ id, x: 120 + i * 90, y: 50, tone: (id === bad ? 'warn' : i ? '' : 'on') as Tone }))
      return { svg: svg(400, 150, said, text(20, 55, t('top', 'sommet'), 'muted', 'start') + graph(nodes, stack.slice(1).map((to, i) => ({ from: stack[i], to }))) + text(20, 110, `${t('thread 1 has read:', 'le thread 1 a lu :')} ${seen}`, 'muted', 'start') + text(20, 136, `${t('thread 2 is using:', 'le thread 2 utilise :')} ${held.join(', ') || '∅'}`, held.length ? '' : 'muted', 'start')), text: said }
    }
    const read = t('top A, next B', 'sommet A, suivant B')
    return frames([
      draw(['A', 'B', 'C'], [], read, t('Thread 1 wants to take A. It reads the top and the next one, then is interrupted.', 'Le thread 1 veut prendre A. Il lit le sommet et le suivant, puis il est interrompu.')),
      draw(['C'], ['A', 'B'], read, t('Thread 2 takes A, then B.', 'Le thread 2 prend A, puis B.')),
      draw(['A', 'C'], ['B'], read, t('Thread 2 gives A back and keeps B. The top is A again.', 'Le thread 2 rend A et garde B. Le sommet est de nouveau A.')),
      draw(['B', 'C'], ['B'], read, t('Thread 1 resumes: “the top is still A”, so it puts B. B is in the stack while thread 2 is using it.', 'Le thread 1 reprend : « le sommet est encore A », donc il met B. B est dans la pile alors que le thread 2 s’en sert.'), 'B'),
    ], t('The order of events replayed by the test. With a version number, the last step fails and thread 1 starts again.', 'L’ordre des événements rejoué par le test. Avec un numéro de version, la dernière étape échoue et le thread 1 recommence.'), t('The ABA problem step by step', 'Le problème ABA pas à pas'))
  }

  function edf() {
    const tasks = [{ cost: 2, period: 5 }, { cost: 4, period: 7 }], U = 36, end = 15
    const run = (nearest: boolean) => {
      const left = [0, 0], slots: number[] = []
      let miss = -1
      for (let now = 0; now < end && miss < 0; now++) {
        tasks.forEach((k, i) => { if (now % k.period === 0) { if (left[i] > 0) miss = now; left[i] = k.cost } })
        if (miss >= 0) break
        const key = (i: number) => (nearest ? (Math.floor(now / tasks[i].period) + 1) * tasks[i].period : tasks[i].period)
        const i = [0, 1].filter((k) => left[k] > 0).sort((a, b) => key(a) - key(b))[0] ?? -1
        if (i >= 0) left[i]--
        slots.push(i)
      }
      return { slots, miss }
    }
    const row = (y: number, name: string, r: { slots: number[]; miss: number }) => text(20, y - 10, name, '', 'start') +
      r.slots.map((i, k) => `<rect class="cell ${i === 0 ? 'on' : i === 1 ? 'done' : ''}" x="${20 + k * U}" y="${y}" width="${U}" height="32"/>${text(20 + (k + 0.5) * U, y + 21, i < 0 ? '' : i + 1)}`).join('') +
      (r.miss < 0 ? '' : text(28 + r.miss * U, y + 21, t(`task 2 missed at ${r.miss}`, `tâche 2 manquée à ${r.miss}`), 'warn', 'start'))
    return figure(svg(580, 190, t('Two schedules of the same tasks: earliest deadline first holds, shortest period first misses at 7', 'Deux ordonnancements des mêmes tâches : l’échéance la plus proche tient, la période la plus courte échoue à 7'),
      row(34, t('Earliest deadline first', 'Échéance la plus proche d’abord'), run(true)) + row(112, t('Shortest period first', 'Période la plus courte d’abord'), run(false)) + [0, 5, 7, 10, 14].map((n) => text(20 + n * U, 174, n, 'muted')).join('')),
    t('Task 1: 2 ms every 5. Task 2: 4 ms every 7. Load 34/35. The numbers below mark the arrivals.', 'Tâche 1 : 2 ms toutes les 5. Tâche 2 : 4 ms toutes les 7. Charge 34/35. Les nombres du bas marquent les arrivées.'))
  }

  function traverse() {
    // medians of 15 rounds, in ns per task; x: log2 of the size in KiB
    const x = [3, 5, 7, 9, 11, 13, 15, 17]
    const s = (y: number[], label: string, tone: Tone) => ({ points: x.map((a, i) => [a, y[i]] as [number, number]), label, tone, dots: true })
    const size = (n: number) => (n < 10 ? `${2 ** n} ${t('KiB', 'Kio')}` : `${2 ** (n - 10)} ${t('MiB', 'Mio')}`)
    const chart = plot({
      w: 720, h: 330, x: [3, 17], y: [0.1, 100], xt: [], yt: [0.1, 1, 10, 100], log: true, fmt: num,
      xName: '', yName: t('ns per task (each line: ×10)', 'ns par tâche (chaque trait : ×10)'),
      series: [s([0.926, 0.925, 2.467, 5.008, 9.114, 9.157, 60.934, 72.233], t('shuffled', 'mélangée'), 'warn'), s([0.927, 0.975, 1.444, 1.566, 1.625, 1.559, 2.407, 2.417], '', 'done'), s([0.257, 0.328, 0.446, 0.52, 0.61, 0.612, 2.232, 2.238], '', 'on')],
      label: t('Time per task against size, for an array, a list in order and a shuffled list', 'Temps par tâche selon la taille, pour un tableau, une liste dans l’ordre et une liste mélangée'),
    })
    const at = (n: number) => 62 + ((n - 3) / 14) * (720 - 62 - 90)
    const more = [3, 7, 11, 15].map((n) => text(at(n), 304, size(n), 'muted')).join('') + text(at(17), 304, size(17), 'muted') + text(at(8), 204, t('list, in order', 'liste, dans l’ordre'), 'done') + text(at(8), 250, t('array', 'tableau'), 'on')
    return figure(chart.replace('</svg>', `${more}</svg>`),
      t('64-byte tasks read one after the other, median of 15 rounds. Ryzen 9 3900X, one core, Linux 7.3.7, 26 December 2026. L1 32 KiB, L2 512 KiB, L3 16 MiB. <a href="/library/algorithms/files/bench/traverse.csv">All the values</a>.', 'Tâches de 64 octets lues l’une après l’autre, médiane de 15 séries. Ryzen 9 3900X, un cœur, Linux 7.3.7, 26 décembre 2026. L1 32 Kio, L2 512 Kio, L3 16 Mio. <a href="/library/algorithms/files/bench/traverse.csv">Toutes les valeurs</a>.'))
  }

  return { growth: growth(), ring: ring(), rotation: rotation(), heap: heap(), trie: trie(), decision: decision(), traversal: traversal(), dag: dag(), flow: flow(), table: table(), buddy: buddy(), aba: aba(), edf: edf(), traverse: traverse() }
}
