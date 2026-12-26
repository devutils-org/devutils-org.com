// The drawings of the page, by id: a card or a step names the one it shows.

import type { Lang } from '../i18n.ts'
import { cells, figure, plot, svg, text, type Tone } from '../foundations/draw.ts'

// p99 lateness of each round, in µs, from files/lab/data/runs.jsonl.gz (analyze.py)
const P99: Record<string, number[]> = {
  other: [381.6, 125.1, 357.8, 130.3, 23.3, 507.7, 483.1, 581.5, 203.4, 507.5, 432.1, 7.5, 356.4, 9.2],
  batch: [496.9, 90.9, 193.0, 511.9, 67.2, 508.5, 8.7, 307.3, 16.2, 324.6, 364.9, 183.2, 146.4, 326.1],
  nice19: [7.8, 9.0, 7.2, 16.8, 6.9, 9.0, 6.5, 887.1, 7.4, 133.5, 7.2, 7.8, 9.1, 8.1],
}

// a box with one or two lines of words, and a straight arrow
const box = (x: number, y: number, w: number, h: number, lines: string[], tone: Tone = '') =>
  `<rect class="cell ${tone}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>${lines.map((l, i) => text(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 19, l, i ? 'muted' : '')).join('')}`
const arrow = (x1: number, y1: number, x2: number, y2: number, tone: Tone = '') => {
  const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, bx = x2 - ux * 9, by = y2 - uy * 9
  return `<path class="edge ${tone}" d="M${x1} ${y1}L${bx.toFixed(1)} ${by.toFixed(1)}"/><path class="head" d="M${x2} ${y2}L${(bx - uy * 5).toFixed(1)} ${(by + ux * 5).toFixed(1)}L${(bx + uy * 5).toFixed(1)} ${(by - ux * 5).toFixed(1)}z"/>`
}

export function figures(lang: Lang): Record<string, string> {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const n = (v: number | string) => (lang === 'fr' ? String(v).replace('.', ',').replace('%', ' %') : String(v))

  const top = [t('Question', 'Question'), t('What is known', 'État de l’art'), t('Hypothesis', 'Hypothèse'), t('Prediction', 'Prédiction')]
  const low = [t('New question', 'Nouvelle question'), t('Discussion', 'Discussion'), t('Analysis', 'Analyse'), t('Experiment', 'Expérience')]
  const cycle = figure(svg(680, 170, t('A loop: question, what is known, hypothesis, prediction, experiment, analysis, discussion, new question, and back to the start.', 'Une boucle : question, état de l’art, hypothèse, prédiction, expérience, analyse, discussion, nouvelle question, et retour au début.'),
    top.map((s, i) => box(4 + i * 177, 10, 140, 44, [s], i === 2 ? 'on' : '') + (i < 3 ? arrow(146 + i * 177, 32, 179 + i * 177, 32) : '')).join('')
    + low.map((s, i) => box(4 + i * 177, 114, 140, 44, [s]) + (i < 3 ? arrow(179 + i * 177, 136, 146 + i * 177, 136) : '')).join('')
    + arrow(605, 56, 605, 112) + arrow(74, 112, 74, 56)), t('The loop can stop at the second box: the answer may already be known.', 'La boucle peut s’arrêter à la deuxième case : la réponse est peut-être déjà connue.'))

  const confound = figure(svg(640, 190, t('The policy and the number of threads both point to the p99. They changed together, so their effects cannot be separated.', 'La politique et le nombre de threads agissent tous deux sur le p99. Ils ont changé ensemble, donc leurs effets ne se séparent pas.'),
    box(10, 14, 230, 54, [t('Policy', 'Politique'), t('default → batch', 'défaut → batch')], 'on') + box(10, 122, 230, 54, [t('Computing threads', 'Threads de calcul'), '48 → 24'], 'warn') + box(460, 68, 160, 54, ['p99', '÷14'])
    + arrow(242, 44, 456, 86) + arrow(242, 146, 456, 104) + `<path class="edge dim" d="M125 70V120"/>` + text(136, 100, t('changed together', 'changés ensemble'), 'muted', 'start') + text(350, 50, '?', 'muted') + text(350, 148, '?', 'muted')),
  t('The configuration batch-half of the lab: two arrows reach the result, and the data only show their joint effect.', 'La configuration batch-half du lab : deux flèches arrivent au résultat, et les données ne montrent que leur effet conjoint.'))

  const orders: [string, string][] = [['AAAABBBB', '+3.9%'], ['ABABABAB', '+1.0%'], ['ABBABAAB', '0%']]
  const order = figure(svg(560, 230, t('Three orders of eight runs on a machine that slows by 1% per run, and the false difference each one gives between two identical programs.', 'Trois ordres de huit essais sur une machine qui ralentit de 1 % par essai, et la fausse différence que chacun donne entre deux programmes identiques.'),
    text(104, 20, t('slowdown of the machine', 'ralentissement de la machine'), 'muted', 'start') + [...Array(8).keys()].map((i) => text(122 + i * 36, 42, n(`${i}%`), 'muted')).join('')
    + text(420, 20, t('B looks slower by', 'B paraît plus lent de'), 'muted', 'start')
    + orders.map(([o, r], k) => cells(104, 54 + k * 58, [...o], { marks: Object.fromEntries([...o].map((c, i) => [i, c === 'A' ? 'on' : 'done'])), name: [t('in a row', 'à la suite'), t('in turn', 'en alternance'), t('balanced', 'équilibré')][k] }) + text(420, 77 + k * 58, n(r), k === 2 ? '' : 'warn', 'start')).join('')),
  t('A and B are the same program. The order of the runs alone makes the difference.', 'A et B sont le même programme. L’ordre des essais fait à lui seul la différence.'))

  const omission = figure(plot({ w: 680, h: 300, x: [4.5, 6.5], y: [0, 1100], xt: [4.5, 5, 5.5, 6, 6.5], yt: [0, 500, 1000], xName: t('due date (s)', 'date prévue (s)'), yName: t('latency (ms)', 'latence (ms)'), fmt: (v) => n(v),
    series: [{ points: [[4.5, 1], [4.99, 1], [5, 1001], [5.99, 11], [6, 1], [6.5, 1]], tone: 'warn' }, { points: [[5, 1001]], dots: true, tone: 'on', label: t('the only one the polite client sees', 'la seule que voit le client poli') }],
    label: t('Latency by due date. It jumps to 1,001 ms when the server freezes at 5 s, then falls in a straight line to 11 ms at 5.99 s. The polite client records only the first of these.', 'Latence selon la date prévue. Elle saute à 1 001 ms quand le serveur se fige à 5 s, puis descend en ligne droite jusqu’à 11 ms à 5,99 s. Le client poli n’enregistre que la première.') }),
  t('A freeze of one second. The line holds the 100 requests that were due meanwhile; a client that waits its turn records the dot.', 'Un gel d’une seconde. La droite porte les 100 requêtes dues pendant ce temps ; un client qui attend son tour enregistre le point.'))

  const waits = [1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 6, 8, 30, 90]
  const quantile = figure(svg(680, 96, t('Twenty waits sorted from 1 to 90 ms. The tenth, 3, is the median; the nineteenth, 30, is the p95; the twentieth, 90, is the p99.', 'Vingt attentes triées de 1 à 90 ms. La dixième, 3, est la médiane ; la dix-neuvième, 30, est le p95 ; la vingtième, 90, est le p99.'),
    cells(10, 26, waits, { w: 33, marks: { 9: 'on', 18: 'done', 19: 'warn' }, below: { 9: t('median', 'médiane'), 18: 'p95', 19: 'p99' } })
    + text(10, 16, t('rank 1', 'rang 1'), 'muted', 'start') + text(670, 16, t('rank 20', 'rang 20'), 'muted', 'end')),
  t('A quantile is the value at one rank. The mean, 8.65 ms, exceeds eighteen of the twenty waits.', 'Un quantile est la valeur à un certain rang. La moyenne, 8,65 ms, dépasse dix-huit des vingt attentes.'))

  // a horizontal axis in powers of ten
  const L = 150, W = 640
  const scale = (lo: number, hi: number) => (v: number) => L + (Math.log10(v / lo) / Math.log10(hi / lo)) * (W - L - 20)
  const axis = (X: (v: number) => number, ticks: number[], bottom: number) => ticks.map((v) => `<path class="grid" d="M${X(v).toFixed(1)} 16V${bottom}"/>${text(X(v), bottom + 20, n(v), 'muted')}`).join('')

  const lateX = scale(5, 1000), rows: [string, string, Tone][] = [['other', t('default', 'défaut'), 'warn'], ['batch', 'SCHED_BATCH', ''], ['nice19', 'nice 19', 'on']]
  const med = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return (s[6] + s[7]) / 2 }
  const runs = figure(svg(W, 236, t('p99 lateness of 14 rounds for three policies, on a scale in powers of ten. Default and SCHED_BATCH are spread between 7 and 600 µs. nice 19 is packed near 8 µs, with two rounds at 134 and 887.', 'Retard p99 de 14 tours pour trois politiques, sur une échelle en puissances de dix. Défaut et SCHED_BATCH s’étalent entre 7 et 600 µs. nice 19 est groupé vers 8 µs, avec deux tours à 134 et 887.'),
    axis(lateX, [10, 100, 1000], 190) + text(W - 20, 230, t('p99 lateness of one run (µs)', 'retard p99 d’un essai (µs)'), 'muted', 'end')
    + rows.map(([k, name, tone], r) => { const y = 46 + r * 54; return text(L - 14, y + 5, name, '', 'end') + P99[k].map((v, i) => `<circle class="dot ${tone}" cx="${lateX(v).toFixed(1)}" cy="${y + ((i * 5) % 7) * 3 - 9}" r="4"/>`).join('') + `<path class="line ${tone}" d="M${lateX(med(P99[k])).toFixed(1)} ${y - 18}V${y + 18}"/>` }).join('')),
  t('One dot per round, 14 per policy; the bar is the median. The height of a dot has no meaning.', 'Un point par tour, 14 par politique ; la barre est la médiane. La hauteur d’un point ne veut rien dire.'))

  const ratioX = scale(0.02, 5), effects: [string, number, number, number, Tone][] = [['SCHED_BATCH', 0.988, 0.358, 2.678, ''], ['nice 19', 0.087, 0.037, 0.212, 'on'], ['batch, 24 threads', 0.07, 0.032, 0.165, 'warn']]
  const forest = figure(svg(W, 220, t('Ratios of p99 to the default policy with 95% intervals. SCHED_BATCH 0.99 from 0.36 to 2.68, across 1. nice 19 0.087 from 0.037 to 0.212. The unfair comparison 0.070 from 0.032 to 0.165.', 'Rapports des p99 à la politique par défaut, avec intervalles à 95 %. SCHED_BATCH 0,99 de 0,36 à 2,68, de part et d’autre de 1. nice 19 0,087 de 0,037 à 0,212. La comparaison invalide 0,070 de 0,032 à 0,165.'),
    axis(ratioX, [0.03, 0.1, 0.3, 1, 3], 170) + `<path class="line dim" d="M${ratioX(1).toFixed(1)} 16V170"/>`
    + text(ratioX(1) - 8, 12, t('← sooner', '← plus tôt'), 'muted', 'end') + text(ratioX(1) + 8, 12, t('later →', 'plus tard →'), 'muted', 'start') + text(W - 20, 212, t('p99 / p99 of the default policy', 'p99 / p99 de la politique par défaut'), 'muted', 'end')
    + effects.map(([name, m, lo, hi, tone], r) => { const y = 48 + r * 46; return text(L - 14, y + 5, name, '', 'end') + `<path class="line ${tone}" d="M${ratioX(lo).toFixed(1)} ${y}H${ratioX(hi).toFixed(1)}M${ratioX(lo).toFixed(1)} ${y - 6}V${y + 6}M${ratioX(hi).toFixed(1)} ${y - 6}V${y + 6}"/><circle class="dot ${tone}" cx="${ratioX(m).toFixed(1)}" cy="${y}" r="5"/>` }).join('')),
  t('An interval that crosses 1 leaves the question open. The last line is precise and worthless: it also had half as many threads.', 'Un intervalle qui traverse 1 laisse la question ouverte. La dernière ligne est précise et sans valeur : elle avait aussi deux fois moins de threads.'))

  const sweep = figure(plot({ w: 680, h: 310, x: [0, 96], y: [5, 5000], log: true, xt: [0, 12, 24, 48, 96], yt: [10, 100, 1000], xName: t('computing threads, on 24 CPUs', 'threads de calcul, sur 24 CPU'), yName: t('median p99 (µs)', 'p99 médian (µs)'),
    series: [{ points: [[0, 8.6], [12, 9.5], [24, 7.9], [48, 945.3], [96, 2757.7]], tone: 'warn', dots: true, label: t('default', 'défaut') }, { points: [[0, 8.6], [12, 9.3], [24, 7.4], [48, 8.5], [96, 2143.4]], tone: 'on', dots: true }, { points: [[48, 8.5]], tone: 'on', label: 'nice 19' }],
    label: t('Median p99 for 0 to 96 threads. Both policies stay under 10 µs up to 24. At 48 the default reaches 945 µs and nice 19 stays at 8.5. At 96, 2,758 and 2,143.', 'p99 médian de 0 à 96 threads. Les deux politiques restent sous 10 µs jusqu’à 24. À 48 le défaut atteint 945 µs et nice 19 reste à 8,5. À 96, 2 758 et 2 143.') }),
  t('Six rounds of 0.7 s per point, exploratory. The gain exists between two limits; between the points, the line is only a guide.', 'Six tours de 0,7 s par point, exploratoire. Le gain existe entre deux limites ; entre les points, le trait n’est qu’un guide.'))

  const many = [...Array(40).keys()].map((i) => i + 1)
  const alarms = figure(plot({ w: 680, h: 290, x: [1, 40], y: [0, 1], xt: [1, 10, 20, 30, 40], yt: [0, 0.25, 0.5, 0.75, 1], xName: t('number of tests', 'nombre de tests'), yName: t('probability of at least one false alarm', 'probabilité d’au moins une fausse alerte'), fmt: (v) => n(v),
    series: [{ points: many.map((m) => [m, 1 - 0.95 ** m]), tone: 'warn', label: t('at 5% each', 'à 5 % chacun') }, { points: many.map((m) => [m, 1 - (1 - 0.05 / m) ** m]), tone: 'on', label: 'Bonferroni' }],
    label: t('The probability climbs from 5% for one test to 64% for twenty and 87% for forty. With Bonferroni it stays just under 5%.', 'La probabilité monte de 5 % pour un test à 64 % pour vingt et 87 % pour quarante. Avec Bonferroni elle reste juste sous 5 %.') }),
  t('Independent tests, with no real effect anywhere.', 'Tests indépendants, sans aucun effet réel.'))

  const links: [string, string][] = [[t('program', 'programme'), 'commit'], [t('run', 'essai'), t('machine, load', 'machine, charge')], [t('raw data', 'données brutes'), t('never edited', 'jamais modifiées')], [t('analysis', 'analyse'), t('script, seed', 'script, graine')], [t('figure', 'figure'), t('one command', 'une commande')], [t('sentence', 'phrase'), t('conditions', 'conditions')]]
  const chain = figure(svg(680, 190, t('Program, run, raw data, analysis, figure, sentence: each leads to the next, and each carries what must be recorded.', 'Programme, essai, données brutes, analyse, figure, phrase : chacun mène au suivant, et chacun porte ce qu’il faut noter.'),
    links.map(([a, b], i) => { const x = 10 + (i % 3) * 235, y = i < 3 ? 12 : 118; return box(x, y, 185, 56, [a, b], i === 2 ? 'on' : '') + (i % 3 < 2 ? arrow(x + 188, y + 28, x + 232, y + 28) : '') }).join('')
    + `<path class="edge" d="M572 70V93H102V106"/>` + arrow(102, 104, 102, 117)),
  t('Checking a number means going up this chain from the end. A dated file is written at each link by the program itself.', 'Vérifier un nombre, c’est remonter cette chaîne depuis la fin. À chaque maillon, le programme écrit lui-même un fichier daté.'))

  const paths = figure(svg(680, 250, t('Three ways out of a manuscript: a preprint, online in days and not reviewed; peer review then a conference or journal, in months; code and data to an archive that gives a DOI, not reviewed.', 'Trois sorties d’un manuscrit : une prépublication, en ligne en quelques jours et non évaluée ; l’évaluation par les pairs puis une conférence ou une revue, en quelques mois ; le code et les données vers une archive qui donne un DOI, non évaluée.'),
    box(6, 95, 150, 56, [t('Work', 'Travail'), t('text, code, data', 'texte, code, données')]) + box(240, 8, 190, 56, [t('Preprint', 'Prépublication'), 'arXiv, HAL']) + box(240, 95, 190, 56, [t('Peer review', 'Évaluation'), t('other researchers', 'par les pairs')], 'on') + box(240, 182, 190, 56, [t('Archive', 'Archive'), 'Zenodo, DOI'])
    + box(500, 95, 170, 56, [t('Conference, journal', 'Conférence, revue'), t('reviewed', 'évalué')], 'done') + arrow(158, 112, 238, 46) + arrow(158, 123, 238, 123) + arrow(158, 134, 238, 200) + arrow(432, 123, 498, 123)
    + text(444, 41, t('public, not reviewed', 'public, non évalué'), 'muted', 'start') + text(444, 215, t('citable, not reviewed', 'citable, non évalué'), 'muted', 'start')),
  t('The same work may take all three ways. Only the middle one includes a judgement on its content.', 'Le même travail peut prendre les trois chemins. Seul celui du milieu comporte un jugement sur le contenu.'))

  return { cycle, confound, order, omission, quantile, runs, forest, sweep, alarms, chain, paths }
}
