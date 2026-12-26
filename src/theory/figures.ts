// The drawings of the page, by id: a card or a step names the one it shows.

import type { Lang } from '../i18n.ts'
import { cells, figure, frames, graph, svg, text, type Edge, type Tone } from '../foundations/draw.ts'

// the run of the machine for aⁿbⁿ on aabb, as public/library/theoretical-cs/files/turing.rs
// prints it: the tape, the square under the head, the state
const RUN: [string, number, string][] = [
  ['aabb', 0, 'start'], ['Xabb', 1, 'find_b'], ['Xabb', 2, 'find_b'], ['XaYb', 1, 'back'], ['XaYb', 0, 'back'], ['XaYb', 1, 'start'], ['XXYb', 2, 'find_b'],
  ['XXYb', 3, 'find_b'], ['XXYY', 2, 'back'], ['XXYY', 1, 'back'], ['XXYY', 2, 'start'], ['XXYY', 3, 'check'], ['XXYY', 4, 'check'], ['XXYY', 5, 'accept'],
]

export function figures(lang: Lang): Record<string, string> {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)

  // drawn once for the card and once for the journey: each copy needs arrow heads of its own
  const numberDfa = () => figure(svg(680, 210, t('Automaton for numbers. Start goes to Sign on a sign and to Int on a digit; Sign goes to Int on a digit; Int stays on a digit and goes to Point on a point; Point goes to Frac on a digit; Frac stays on a digit. Int and Frac accept.', 'Automate des nombres. Start va vers Sign sur un signe et vers Int sur un chiffre ; Sign va vers Int sur un chiffre ; Int reste sur un chiffre et va vers Point sur un point ; Point va vers Frac sur un chiffre ; Frac reste sur un chiffre. Int et Frac acceptent.'),
    graph([
      { id: 'Start', x: 80, y: 90, r: 28, start: true }, { id: 'Sign', x: 200, y: 165, r: 28 }, { id: 'Int', x: 320, y: 90, r: 28, double: true }, { id: 'Point', x: 460, y: 90, r: 28 }, { id: 'Frac', x: 600, y: 90, r: 28, double: true },
    ], [
      { from: 'Start', to: 'Int', label: '0-9' }, { from: 'Start', to: 'Sign', label: '+ -', bend: 14 }, { from: 'Sign', to: 'Int', label: '0-9', bend: 14 }, { from: 'Int', to: 'Int', label: '0-9' }, { from: 'Int', to: 'Point', label: '.' }, { from: 'Point', to: 'Frac', label: '0-9' }, { from: 'Frac', to: 'Frac', label: '0-9' },
    ])), t('Double circle: the text may end here. Every other character leads to a sixth state, Dead, left out of the drawing.', 'Double cercle : le texte peut finir ici. Tout autre caractère mène à un sixième état, Dead, absent du dessin.'))

  const subset = figure(svg(660, 350, t('Above, a nondeterministic automaton with states a, b, c. Below, the deterministic automaton made of the sets a, ab, ac and abc.', 'En haut, un automate non déterministe à états a, b, c. En bas, l’automate déterministe formé des ensembles a, ab, ac et abc.'),
    text(6, 20, t('NFA: guesses which 1 is the one', 'NFA : devine quel 1 est le bon'), 'muted', 'start')
    + graph([{ id: 'a', x: 190, y: 90, start: true }, { id: 'b', x: 330, y: 90 }, { id: 'c', x: 470, y: 90, double: true }], [{ from: 'a', to: 'a', label: '0, 1' }, { from: 'a', to: 'b', label: '1' }, { from: 'b', to: 'c', label: '0, 1' }])
    + text(6, 160, t('DFA: one state per set', 'DFA : un état par ensemble'), 'muted', 'start')
    + graph([{ id: 'a', x: 90, y: 250, r: 26, start: true }, { id: 'ab', label: 'a b', x: 240, y: 250, r: 26 }, { id: 'abc', label: 'a b c', x: 420, y: 205, r: 28, double: true }, { id: 'ac', label: 'a c', x: 420, y: 310, r: 26, double: true }], [
      { from: 'a', to: 'a', label: '0' }, { from: 'a', to: 'ab', label: '1' }, { from: 'ab', to: 'abc', label: '1' }, { from: 'ab', to: 'ac', label: '0', bend: -14 }, { from: 'abc', to: 'abc', label: '1' }, { from: 'abc', to: 'ac', label: '0' }, { from: 'ac', to: 'ab', label: '1', bend: -14 }, { from: 'ac', to: 'a', label: '0', bend: -60 },
    ])), t('“The second symbol from the end is a 1.” The sets that hold c accept.', '« L’avant-dernier symbole est un 1. » Les ensembles qui contiennent c acceptent.'))

  const parity = (s: [string, number, number, Tone][]) => s.map(([id, x, y, tone]) => ({ id, x, y, tone, double: id === '0' || id === '2' || id === '02', label: id === '02' ? '0 2' : id === '13' ? '1 3' : id }))
  const minimize = figure(svg(640, 220, t('Left, four states; 0 and 2 accept and behave alike, 1 and 3 as well. Right, the two states left after merging.', 'À gauche, quatre états ; 0 et 2 acceptent et se comportent pareil, 1 et 3 aussi. À droite, les deux états qui restent après fusion.'),
    graph(parity([['0', 60, 50, 'on'], ['1', 220, 50, 'done'], ['2', 220, 170, 'on'], ['3', 60, 170, 'done']]), [
      { from: '0', to: '1', label: '1' }, { from: '1', to: '2', label: '1' }, { from: '2', to: '3', label: '1' }, { from: '3', to: '0', label: '1' }, { from: '0', to: '2', tone: 'dim' }, { from: '2', to: '0', tone: 'dim' }, { from: '1', to: '3', tone: 'dim' }, { from: '3', to: '1', tone: 'dim' }])
    + text(330, 115, '→', 'muted')
    + graph(parity([['02', 430, 110, 'on'], ['13', 570, 110, 'done']]), [{ from: '02', to: '02', label: '0' }, { from: '13', to: '13', label: '0' }, { from: '02', to: '13', label: '1', bend: -20 }, { from: '13', to: '02', label: '1', bend: -20 }])),
  t('“An even number of 1s.” The diagonal arrows of the first drawing read a 0. States of the same colour cannot be told apart by any text.', '« Un nombre pair de 1. » Les flèches en diagonale du premier dessin lisent un 0. Aucun texte ne distingue deux états de la même couleur.'))

  const pumping = () => figure(svg(640, 200, t('A path from the start to a state q, a loop from q back to q, then a path to an accepting state.', 'Un chemin du départ à un état q, une boucle de q à q, puis un chemin jusqu’à un état acceptant.'),
    graph([{ id: 's', label: '', x: 90, y: 130, start: true }, { id: 'q', x: 310, y: 130, tone: 'on' }, { id: 'l1', label: '', x: 240, y: 40 }, { id: 'l2', label: '', x: 380, y: 40 }, { id: 'f', label: '', x: 540, y: 130, double: true }], [
      { from: 's', to: 'q', label: 'x' }, { from: 'q', to: 'l1', tone: 'on', bend: -8 }, { from: 'l1', to: 'l2', label: 'y', tone: 'on', bend: -8 }, { from: 'l2', to: 'q', tone: 'on', bend: -8 }, { from: 'q', to: 'f', label: 'z' }])
    + text(320, 190, 'xz    xyz    xyyz    xyyyz …', 'muted')),
  t('The state q comes back while reading, so the piece y read in between can be skipped or repeated: the end is the same.', 'L’état q revient pendant la lecture, donc le morceau y lu entre les deux peut être sauté ou répété : la fin est la même.'))

  const nested: [string, string, string][] = [
    ['3', t('regular', 'réguliers'), t('numbers, identifiers', 'nombres, identifiants')], ['2', t('context-free', 'hors contexte'), 'aⁿbⁿ'], ['1', t('context-sensitive', 'contextuels'), 'aⁿbⁿcⁿ'], ['0', t('recognizable', 'reconnaissables'), t('programs that stop', 'programmes qui s’arrêtent')]]
  const shells = (rows: [string, string, string][], label: string) => { const h = 58; return svg(640, rows.length * h + 14, label, [...rows].reverse().map(([, name, ex], i) => { const inset = i * 34; return `<rect class="cell" x="${1 + inset}" y="${1 + i * h * 0.86}" width="${638 - 2 * inset}" height="${rows.length * h - i * h * 0.86 + 8 - inset * 0.18}" rx="14"/>${text(20 + inset, i * h * 0.86 + 32, name, '', 'start')}${text(620 - inset, i * h * 0.86 + 32, ex, 'muted', 'end')}` }).join('')) }
  const chomsky = figure(shells(nested, t('Four classes of languages, each inside the next: regular, context-free, context-sensitive, recognizable.', 'Quatre classes de langages, chacune dans la suivante : réguliers, hors contexte, contextuels, reconnaissables.')), t('Each class contains the one inside it. On the right, a language that is not in the smaller one.', 'Chaque classe contient celle qui est à l’intérieur. À droite, un langage qui n’est pas dans la plus petite.'))

  const classes = figure(svg(640, 300, t('P inside both NP and co-NP, which overlap; both inside PSPACE, itself inside EXPTIME.', 'P est dans NP et dans co-NP, qui se recoupent ; les deux sont dans PSPACE, elle-même dans EXPTIME.'),
    `<rect class="cell" x="1" y="1" width="638" height="298" rx="18"/><rect class="cell" x="45" y="45" width="550" height="235" rx="16"/><ellipse class="node" cx="255" cy="175" rx="165" ry="78"/><ellipse class="node" cx="385" cy="175" rx="165" ry="78"/><ellipse class="node on" cx="320" cy="175" rx="58" ry="38"/>`
    + text(20, 30, 'EXPTIME', '', 'start') + text(64, 74, 'PSPACE', '', 'start') + text(165, 180, 'NP') + text(478, 180, 'co-NP') + text(320, 180, 'P')),
  t('The drawing shows what is believed. Only one border is known to exist: P and EXPTIME differ.', 'Le dessin montre ce qu’on croit. Une seule frontière est prouvée : P et EXPTIME sont différentes.'))

  // a tree: nodes are [id, label, x, y], drawn without arrow heads
  const tree = (w: number, h: number, label: string, nodes: [string, string, number, number, Tone?][], links: string, r = 17) =>
    svg(w, h, label, graph(nodes.map(([id, l, x, y, tone]) => ({ id, label: l, x, y, r, tone })), links.split(' ').map((e): Edge => ({ from: e[0], to: e[1], plain: true }))))
  const sum: [string, string, number, number, Tone?][] = [['a', '+', 110, 30, 'on'], ['b', '2', 60, 95], ['c', '×', 160, 95], ['d', '3', 115, 160], ['e', '4', 205, 160]]
  const parseTree = figure(tree(270, 185, t('A plus at the top; on its left 2, on its right a product of 3 and 4.', 'Un plus en haut ; à gauche 2, à droite le produit de 3 et 4.'), sum, 'ab ac cd ce'), t('The tree of 2+3*4: the product is computed first because it is lower.', 'L’arbre de 2+3*4 : le produit est calculé en premier parce qu’il est plus bas.'))
  const ambiguity = figure(svg(560, 215, t('Two trees for 2+3*4. In the first the sum is at the top: 14. In the second the product is: 20.', 'Deux arbres pour 2+3*4. Dans le premier la somme est en haut : 14. Dans le second, c’est le produit : 20.'),
    graph([...sum, ['f', '×', 410, 30, 'warn'], ['g', '+', 360, 95], ['h', '4', 460, 95], ['i', '2', 315, 160], ['j', '3', 405, 160]].map(([id, label, x, y, tone]) => ({ id: String(id), label: String(label), x: Number(x), y: Number(y), r: 17, tone: tone as Tone | undefined })), 'ab ac cd ce fg fh gi gj'.split(' ').map((e) => ({ from: e[0], to: e[1], plain: true })))
    + text(140, 208, '2 + 12 = 14') + text(390, 208, '5 × 4 = 20')), t('With the single rule E → E + E | E * E | digit, 2+3*4 has both. One symbol per priority leaves only the first.', 'Avec la seule règle E → E + E | E * E | chiffre, 2+3*4 a les deux. Un symbole par priorité ne laisse que le premier.'))

  const stackRun: [number, string, string][] = [
    [0, ']', t('[ is read: it will have to be closed, ] goes on the stack.', 'On lit [ : il faudra le fermer, ] va sur la pile.')], [1, '])', t('( is read: ) goes on top.', 'On lit ( : ) va au sommet.')], [2, '])', t('1 changes nothing.', '1 ne change rien.')], [3, ']', t(') is read, and it is what the top expected: off it goes.', 'On lit ), et c’est ce que le sommet attendait : on l’enlève.')], [4, '', t('] is read and matches too. The text is over and the stack empty: accepted.', 'On lit ], qui correspond aussi. Le texte est fini et la pile vide : accepté.')]]
  const stack = frames(stackRun.map(([at, s, line]) => ({
    svg: svg(420, 165, `${t('Text [(1)], symbol', 'Texte [(1)], symbole')} ${at + 1}. ${t('Stack', 'Pile')} : ${s || t('empty', 'vide')}`,
      cells(20, 60, [...'[(1)]'], { marks: Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, i < at ? 'dim' : i === at ? 'on' : ''])) }) + text(110, 45, t('text', 'texte'), 'muted')
      + [...s].map((c, i) => cells(320, 105 - i * 36, [c], { marks: { 0: i === s.length - 1 ? 'on' : '' } })).join('') + `<path class="edge" d="M310 142H366"/>` + text(338, 160, t('stack', 'pile'), 'muted')),
    text: line })), t('The stack holds the closing brackets still expected, the next one on top.', 'La pile contient les fermantes encore attendues, la prochaine au sommet.'), t('Checking brackets, step by step', 'Vérifier des parenthèses, pas à pas'))

  const said: Record<number, string> = {
    0: t('The head is on the first a.', 'La tête est sur le premier a.'), 1: t('The a is crossed out (X). Now to find a b.', 'Le a est barré (X). Il faut maintenant trouver un b.'), 2: t('An a is stepped over.', 'On passe par-dessus un a.'), 3: t('The first b is crossed out (Y). Back to the left.', 'Le premier b est barré (Y). Retour vers la gauche.'), 4: t('Back as far as the last X.', 'On revient jusqu’au dernier X.'), 5: t('One square right of the X: the next a.', 'Une case à droite du X : le a suivant.'), 6: t('It is crossed out in its turn.', 'Il est barré à son tour.'), 7: t('The Y is stepped over, here is a b.', 'On passe le Y, voici un b.'), 8: t('It is crossed out. Back again.', 'Il est barré. Retour encore.'), 9: t('Here is an X.', 'Voici un X.'), 10: t('To its right there is no a left, but a Y.', 'À sa droite, il n’y a plus de a, mais un Y.'), 11: t('Only Y may remain: checking.', 'Il ne doit rester que des Y : on vérifie.'), 12: t('A blank: the end of the word.', 'Un blanc : la fin du mot.'), 13: t('Nothing left over. The word is accepted after 13 steps.', 'Rien n’est en trop. Le mot est accepté après 13 pas.') }
  const tape = frames(RUN.map(([w, head, state], i) => ({
    svg: svg(420, 110, `${t('Step', 'Pas')} ${i}, ${t('state', 'état')} ${state}, ${t('tape', 'ruban')} ${w}, ${t('head on square', 'tête sur la case')} ${head + 1}`, text(20, 22, `${t('step', 'pas')} ${i}`, 'muted', 'start') + text(400, 22, state, state === 'accept' ? 'done' : 'on', 'end') + cells(90, 42, [...w.padEnd(6, ' ')], { size: 40, marks: { [head]: state === 'accept' ? 'done' : 'on' } }) + text(90 + head * 40 + 20, 102, '▲', 'muted')),
    text: said[i] })), t('The machine that recognizes aⁿbⁿ, on aabb. The boxed square is under the head; the state is at the top right.', 'La machine qui reconnaît aⁿbⁿ, sur aabb. La case éclairée est sous la tête ; l’état est en haut à droite.'), t('A Turing machine at work', 'Une machine de Turing au travail'))

  const answers = [[1, 0, 1, 1], [0, 0, 1, 0], [1, 1, 1, 0], [0, 1, 0, 0]], word = (b: number) => (b ? t('stops', 's’arrête') : t('loops', 'boucle')), flip = answers.map((r, i) => 1 - r[i])
  const diagonal = figure(svg(560, 250, t('A table of programs against programs given as input. The last row does the opposite of the diagonal, so it differs from every row.', 'Un tableau de programmes contre des programmes donnés en entrée. La dernière ligne fait le contraire de la diagonale, donc elle diffère de chaque ligne.'),
    [1, 2, 3, 4].map((n, i) => text(130 + i * 96 + 48, 20, `${t('on', 'sur')} p${n}`, 'muted')).join('')
    + answers.map((r, i) => cells(130, 32 + i * 36, r.map(word), { size: 36, w: 96, name: `p${i + 1}`, marks: { [i]: 'on' } })).join('')
    + cells(130, 196, flip.map(word), { size: 36, w: 96, name: 'contrary', marks: { 0: 'warn', 1: 'warn', 2: 'warn', 3: 'warn' } })), t('Invented answers. “contrary” reverses the lit diagonal: it differs from p1 on p1, from p2 on p2, and so on. It has no row in the table, yet it is a program as soon as “halts” is one.', 'Réponses inventées. « contrary » inverse la diagonale éclairée : elle diffère de p1 sur p1, de p2 sur p2, et ainsi de suite. Elle n’a de ligne nulle part, et c’est pourtant un programme dès que « halts » en est un.'))

  const clause = [[1, 2, 3], [-1, -2, 3], [-1, 2, -3]], spots = [[[70, 70], [140, 190], [210, 70]], [[300, 70], [370, 190], [440, 70]], [[530, 70], [600, 190], [670, 70]]]
  const lit = (l: number) => `${l < 0 ? '¬' : ''}x${'₁₂₃'[Math.abs(l) - 1]}`, at = clause.flatMap((c, i) => c.map((l, j) => ({ id: `${i}${j}`, l, i, x: spots[i][j][0], y: spots[i][j][1] })))
  const chosen = new Set(['00', '11', '22'])
  const sat = figure(svg(740, 270, t('Nine vertices in three triangles, one per clause. Edges also join each variable to its negation. Three vertices, one per triangle, have no edge between them.', 'Neuf sommets en trois triangles, un par clause. Des arêtes relient aussi chaque variable à sa négation. Trois sommets, un par triangle, n’ont aucune arête entre eux.'),
    graph(at.map((v) => ({ id: v.id, label: lit(v.l), x: v.x, y: v.y, r: 23, tone: (chosen.has(v.id) ? 'done' : '') as Tone })), at.flatMap((a, k) => at.slice(k + 1).flatMap((b): Edge[] => (a.i === b.i ? [{ from: a.id, to: b.id, plain: true }] : a.l === -b.l ? [{ from: a.id, to: b.id, plain: true, tone: 'dim', bend: a.y === b.y ? (a.y < 100 ? -(b.x - a.x) * 0.16 : (b.x - a.x) * 0.16) : 0 }] : []))))
    + text(140, 262, 'x₁ ∨ x₂ ∨ x₃', 'muted') + text(370, 262, '¬x₁ ∨ ¬x₂ ∨ x₃', 'muted') + text(600, 262, '¬x₁ ∨ x₂ ∨ ¬x₃', 'muted')), t('One triangle per clause; the pale lines join x and ¬x. The three green vertices are independent: x₁ true, x₂ and x₃ false.', 'Un triangle par clause ; les traits pâles relient x et ¬x. Les trois sommets verts sont indépendants : x₁ vrai, x₂ et x₃ faux.'))

  const events = figure(svg(600, 230, t('Three processes. P does a then sends b; Q receives it as c then sends d; R does e then receives d as f.', 'Trois processus. P fait a puis envoie b ; Q le reçoit en c puis envoie d ; R fait e puis reçoit d en f.'),
    ['P', 'Q', 'R'].map((p, i) => text(20, 45 + i * 70, p, 'muted') + `<path class="grid" d="M40 ${40 + i * 70}H580"/>`).join('')
    + graph([['a', 100, 40, 1], ['b', 210, 40, 2], ['c', 300, 110, 3], ['d', 400, 110, 4], ['e', 160, 180, 1], ['f', 500, 180, 5]].map(([id, x, y, n]) => ({ id: String(id), x: Number(x), y: Number(y), r: 16, label: `${id}`, tone: (id === 'e' ? 'warn' : 'on') as Tone, n })), [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }, { from: 'd', to: 'f' }, { from: 'e', to: 'f' }])
    + ([[100, 40, 1], [210, 40, 2], [300, 110, 3], [400, 110, 4], [160, 180, 1], [500, 180, 5]] as const).map(([x, y, n]) => text(x, y + 34, n, 'muted')).join('')), t('Under each event, its Lamport number. e has no order with a, b, c or d: it only comes before f.', 'Sous chaque événement, son numéro de Lamport. e n’a pas d’ordre avec a, b, c ni d : il précède seulement f.'))

  return { chomsky, 'number-dfa': numberDfa(), 'number-dfa-walk': numberDfa(), subset, minimize, pumping: pumping(), 'pumping-walk': pumping(), ambiguity, 'parse-tree': parseTree, stack, tape, diagonal, 'sat-graph': sat, classes, events }
}
