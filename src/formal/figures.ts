// The drawings of the page, by id: a card or a step names the one it shows.
// States, traces and counts are those of public/library/formal-methods/files/.

import type { Lang } from '../i18n.ts'
import { cells, figure, frames, graph, plot, svg, text, type Edge, type Tone } from '../foundations/draw.ts'

export function figures(lang: Lang): Record<string, string> {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const box = (x: number, y: number, w: number, h: number, s: string, tone: Tone = '', sub = '') =>
    `<rect class="cell ${tone}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>${text(x + w / 2, y + h / 2 + (sub ? -3 : 5), s)}${sub ? text(x + w / 2, y + h / 2 + 15, sub, 'muted') : ''}`
  const arrow = (x1: number, y1: number, x2: number, y2: number, tone: Tone = '') => {
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d
    return `<path class="edge ${tone}" d="M${x1} ${y1}L${x2} ${y2}M${x2 - 8 * ux + 4 * uy} ${y2 - 8 * uy - 4 * ux}L${x2} ${y2}L${x2 - 8 * ux - 4 * uy} ${y2 - 8 * uy + 4 * ux}"/>`
  }

  // ----- the queue that looks, then pushes
  const race = ([a, b]: [string, string], items: string[], who: number) => svg(560, 140, t(`P1: ${a}. P2: ${b}. Queue: ${items.join(', ') || 'empty'}.`, `P1 : ${a}. P2 : ${b}. File : ${items.join(', ') || 'vide'}.`),
    `${box(10, 10, 170, 48, 'P1', who === 1 ? 'on' : '', a)}${box(10, 80, 170, 48, 'P2', who === 2 ? 'on' : '', b)}${text(330, 34, t('queue, one slot', 'file, une place'), 'muted')}${cells(300, 48, [items[0] ?? ''], { size: 60, marks: items[0] ? { 0: items.length > 1 ? 'warn' : 'done' } : {} })}${items[1] ? cells(366, 48, [items[1]], { size: 60, marks: { 0: 'warn' } }) + text(440, 83, t('one too many', 'un de trop'), 'warn', 'start') : ''}`)
  const look = t('about to look', 'va regarder'), push = t('about to push', 'va déposer')

  // ----- one condition variable: everybody ends up asleep
  const sleep = (full: string, asleep: string[], who: string) => svg(560, 130, t(`Queue: ${full || 'empty'}. Asleep: ${asleep.join(', ') || 'nobody'}.`, `File : ${full || 'vide'}. Endormis : ${asleep.join(', ') || 'personne'}.`),
    `${['P1', 'P2', 'C'].map((n, i) => box(10 + i * 112, 34, 98, 56, n, asleep.length === 3 ? 'warn' : asleep.includes(n) ? 'dim' : who === n ? 'on' : '', asleep.includes(n) ? t('asleep', 'dort') : t('awake', 'éveillé'))).join('')}${text(450, 24, t('queue', 'file'), 'muted')}${cells(420, 34, [full], { size: 56, marks: full ? { 0: 'done' } : {} })}`)

  // ----- every state of the first version, as the small checker visits them
  const S = (id: string, x: number, y: number, tone: Tone = '') => ({ id, x, y, tone, r: 29 })
  const e = (from: string, to: string, label = '', o: Partial<Edge> = {}): Edge => ({ from, to, label, ...o })

  const lasso = (last: Tone) => graph([
    { id: '0', x: 40, y: 60, label: '' }, { id: '1', x: 120, y: 60, label: '' }, { id: '2', x: 200, y: 60, label: '' }, { id: '3', x: 280, y: 60, label: '', tone: last }, { id: '4', x: 360, y: 60, label: '', tone: last },
  ], [e('0', '1'), e('1', '2'), e('2', '3', '', { tone: last }), e('3', '4', '', { tone: last, bend: -22 }), e('4', '3', '', { tone: last, bend: -22 })])

  return {
    'race-trace': frames([
      { svg: race([look, look], [], 0), text: t('The queue has one slot, and it is empty.', 'La file a une seule place, et elle est vide.') },
      { svg: race([push, look], [], 1), text: t('P1 looks: there is room. It gets ready to push.', 'P1 regarde : il y a de la place. Il se prépare à déposer.') },
      { svg: race([push, push], [], 2), text: t('P2 looks before P1 has pushed. It sees the same room.', 'P2 regarde avant que P1 ait déposé. Il voit la même place.') },
      { svg: race([look, push], ['P1'], 1), text: t('P1 pushes. What P2 saw is no longer true, and P2 does not know it.', 'P1 dépose. Ce que P2 a vu n’est plus vrai, et P2 ne le sait pas.') },
      { svg: race([look, look], ['P1', 'P2'], 2), text: t('P2 pushes. Two items in a queue of one.', 'P2 dépose. Deux éléments dans une file d’une place.') },
    ], t('The shortest counterexample TLC finds on RacyQueue.tla.', 'Le plus court contre-exemple que trouve TLC sur RacyQueue.tla.'), t('Counterexample, state by state', 'Contre-exemple, état par état')),

    'race-graph': figure(svg(690, 330, t('The eight states of the first version. From empty with nobody waiting, each producer may look; when both have looked, two pushes lead to a queue of length 2.', 'Les huit états de la première version. Depuis la file vide, chaque producteur peut regarder ; quand les deux ont regardé, deux dépôts mènent à une file de longueur 2.'), graph([
      { ...S('CC0', 90, 165), start: true, label: 'LL0' }, { ...S('PC0', 230, 60), label: 'PL0' }, { ...S('CP0', 230, 270), label: 'LP0' }, { ...S('PP0', 360, 165, 'on'), label: 'PP0' },
      { ...S('CP1', 490, 60), label: 'LP1' }, { ...S('PC1', 490, 270), label: 'PL1' }, { ...S('CC2', 630, 165, 'warn'), label: 'LL2' }, { ...S('CC1', 230, 165), label: 'LL1' },
    ], [
      e('CC0', 'PC0', '', { tone: 'warn' }), e('CC0', 'CP0'), e('PC0', 'PP0', '', { tone: 'warn' }), e('CP0', 'PP0'),
      e('PP0', 'CP1', '', { tone: 'warn' }), e('PP0', 'PC1'), e('CP1', 'CC2', '', { tone: 'warn' }), e('PC1', 'CC2'),
      e('CC1', 'CC0', '', { tone: 'dim' }), e('PC0', 'CC1', '', { tone: 'dim' }), e('CP0', 'CC1', '', { tone: 'dim' }),
      e('CP1', 'CP0', '', { bend: 60, tone: 'dim' }), e('PC1', 'PC0', '', { bend: -60, tone: 'dim' }),
    ])),
      t('Two letters say what P1 then P2 will do (L: look, P: push), the figure is the queue’s length. In red, a path to the forbidden state. Faint arrows: the consumer takes an item, or a lone push. The arrow from LL2 back to LL1 is left out.', 'Deux lettres disent ce que vont faire P1 puis P2 (L : regarder, P : déposer), le chiffre est la longueur de la file. En rouge, un chemin vers l’état interdit. Flèches pâles : le consommateur retire un élément, ou un dépôt sans rival. La flèche de LL2 vers LL1 n’est pas dessinée.')),

    'sleep-trace': frames([
      { svg: sleep('', [], ''), text: t('One slot, one waiting room for everybody. A success wakes one sleeper, any of them.', 'Une place, une seule salle d’attente pour tous. Chaque succès réveille un dormeur, n’importe lequel.') },
      { svg: sleep('p1', [], 'P1'), text: t('P1 puts an item.', 'P1 dépose un élément.') },
      { svg: sleep('p1', ['P1'], 'P1'), text: t('P1 comes back: full. It goes to sleep.', 'P1 revient : c’est plein. Il s’endort.') },
      { svg: sleep('p1', ['P1', 'P2'], 'P2'), text: t('P2 finds it full too, and goes to sleep.', 'P2 trouve la file pleine aussi, et s’endort.') },
      { svg: sleep('', ['P2'], 'C'), text: t('C takes the item and wakes P1.', 'C prend l’élément et réveille P1.') },
      { svg: sleep('', ['P2', 'C'], 'C'), text: t('C is quicker than P1: it comes back, finds nothing, goes to sleep.', 'C est plus rapide que P1 : il revient, ne trouve rien, s’endort.') },
      { svg: sleep('p1', ['C'], 'P1'), text: t('P1 puts an item and wakes one sleeper. It happens to be P2, when C was the one to wake.', 'P1 dépose et réveille un dormeur. Le sort désigne P2, alors que c’est C qu’il fallait réveiller.') },
      { svg: sleep('p1', ['P1', 'C'], 'P1'), text: t('P1 comes back: full. It goes to sleep.', 'P1 revient : c’est plein. Il s’endort.') },
      { svg: sleep('p1', ['P1', 'P2', 'C'], 'P2'), text: t('P2 finds it full and goes to sleep. Nobody is left to wake anybody.', 'P2 trouve la file pleine et s’endort. Il ne reste personne pour réveiller qui que ce soit.') },
    ], t('The counterexample TLC finds on OneCondvar.tla: eight steps to a complete stop.', 'Le contre-exemple que trouve TLC sur OneCondvar.tla : huit étapes jusqu’à l’arrêt complet.'), t('Deadlock, state by state', 'Interblocage, état par état')),

    refinement: figure(svg(600, 220, t('Above, the sequence a, b. Below, an array of three boxes where the oldest item is in box 2 and the next in box 0.', 'En haut, la suite a, b. En bas, un tableau de trois cases où le plus ancien élément est dans la case 2 et le suivant dans la case 0.'),
      `${text(120, 40, t('what it is', 'ce que c’est'), 'muted', 'end')}${cells(250, 16, ['a', 'b'], { marks: { 0: 'done', 1: 'on' } })}${text(120, 160, t('how it is built', 'comment c’est fait'), 'muted', 'end')}${cells(232, 136, ['b', '–', 'a'], { index: true, marks: { 0: 'on', 1: 'dim', 2: 'done' }, below: { 2: t('head', 'tête') } })}${text(470, 160, t('head = 2, count = 2', 'tête = 2, compte = 2'), 'muted')}<path class="edge done" d="M322 112C322 84 268 92 268 56"/><path class="edge on" d="M250 112C250 84 304 92 304 56"/>`),
      t('The mapping reads the array from the head, going round the end. Every step below must show, above, as a push, a pop, or nothing.', 'La correspondance lit le tableau depuis la tête, en faisant le tour. Chaque étape du bas doit se voir en haut comme un dépôt, un retrait, ou rien.')),

    'two-shapes': figure(svg(640, 270, t('Above, a run that reaches a bad state: its first steps are enough. Below, a run that loops forever without the awaited event: the whole loop is needed.', 'En haut, une exécution qui atteint un mauvais état : ses premiers pas suffisent. En bas, une exécution qui boucle sans l’événement attendu : il faut toute la boucle.'),
      `<g>${graph([{ id: 'a', x: 40, y: 50, label: '' }, { id: 'b', x: 120, y: 50, label: '' }, { id: 'c', x: 200, y: 50, label: '' }, { id: 'd', x: 280, y: 50, label: '✗', tone: 'warn' }], [e('a', 'b'), e('b', 'c'), e('c', 'd', '', { tone: 'warn' })])}${text(420, 46, t('safety broken', 'sûreté violée'), 'warn', 'start')}${text(420, 66, t('a finite prefix shows it', 'un début fini le montre'), 'muted', 'start')}</g><g transform="translate(0 130)">${lasso('warn')}${text(420, 56, t('liveness broken', 'vivacité violée'), 'warn', 'start')}${text(420, 76, t('only the endless loop shows it', 'seule la boucle sans fin le montre'), 'muted', 'start')}</g>`),
      t('Why the two kinds of property are checked in different ways.', 'Pourquoi les deux sortes de propriétés ne se vérifient pas de la même façon.')),

    starvation: figure(svg(620, 250, t('A loop of three states: P2 puts and falls asleep while P1 sleeps, the consumer takes and wakes P2, P2 puts again. P1 is never woken.', 'Une boucle de trois états : P2 dépose et s’endort pendant que P1 dort, le consommateur prend et réveille P2, P2 dépose à nouveau. P1 n’est jamais réveillé.'), graph([
      { id: 'x', x: 130, y: 60, label: t('full', 'plein'), r: 34, tone: 'dim' }, { id: 'y', x: 480, y: 60, label: t('empty', 'vide'), r: 34 }, { id: 'z', x: 305, y: 190, label: t('full', 'plein'), r: 34 },
    ], [e('x', 'y', t('C takes, wakes P2', 'C prend, réveille P2'), { tone: 'on', bend: -8 }), e('y', 'z', '', { tone: 'on', bend: -8 }), e('z', 'x', '', { tone: 'on', bend: -8 })]) + text(414, 148, t('P2 puts', 'P2 dépose'), 'muted', 'start') + text(196, 148, t('P2 falls asleep', 'P2 s’endort'), 'muted', 'end')),
      t('P1 sleeps through the whole loop. Found by TLC even with strong fairness on every producer.', 'P1 dort pendant toute la boucle. Trouvé par TLC même avec l’équité forte sur chaque producteur.')),

    explosion: figure(plot({ x: [2, 5], y: [10, 200000], xt: [2, 3, 4, 5], yt: [10, 100, 1000, 10000, 100000], log: true, xName: t('producers', 'producteurs'), yName: t('distinct states, each line ten times the last', 'états distincts, dix fois plus à chaque ligne'), fmt: (n) => (n < 1000 ? String(n) : `10${'⁰¹²³⁴⁵'[Math.round(Math.log10(n))]}`),
      label: t('Distinct states against the number of producers. With five slots, from 192 to 123,057.', 'États distincts selon le nombre de producteurs. Avec cinq places, de 192 à 123 057.'),
      series: [{ points: [[2, 14], [3, 38], [4, 94], [5, 222]], dots: true, tone: 'done', label: t('1 slot', '1 place') }, { points: [[2, 48], [3, 293], [4, 1318], [5, 4937]], dots: true, label: t('3 slots', '3 places') }, { points: [[2, 192], [3, 2633], [4, 21014], [5, 123057]], dots: true, tone: 'warn', label: t('5 slots', '5 places') }] }),
      t('Counted by TLC on TwoCondvars.tla, with one consumer.', 'Comptés par TLC sur TwoCondvars.tla, avec un consommateur.')),

    dpll: figure(svg(600, 270, t('A search tree. Trying x true forces y, then a contradiction. Going back and trying x false forces y true and leaves a solution.', 'Un arbre de recherche. Essayer x vrai force y, puis une contradiction. Revenir et essayer x faux force y vrai et laisse une solution.'), graph([
      { id: 'r', x: 300, y: 40, label: 'x ?', r: 26 }, { id: 'a', x: 150, y: 130, label: t('y true', 'y vrai'), r: 34 }, { id: 'b', x: 450, y: 130, label: t('y true', 'y vrai'), r: 34 }, { id: 'c', x: 150, y: 228, label: '✗', tone: 'warn' }, { id: 'd', x: 450, y: 228, label: '✓', tone: 'done' },
    ], [e('r', 'a'), e('r', 'b'), e('a', 'c', '', { tone: 'warn' }), e('b', 'd', '', { tone: 'done' })]) + text(208, 80, t('x true', 'x vrai'), 'muted', 'end') + text(392, 80, t('x false', 'x faux'), 'muted', 'start') + text(166, 186, 'z ∧ ¬z', 'muted', 'start') + text(466, 186, t('z free', 'z libre'), 'muted', 'start')),
      t('The four clauses of the example: one choice, one dead end, one step back.', 'Les quatre clauses de l’exemple : un choix, une impasse, un retour en arrière.')),

    signs: figure(svg(460, 250, t('A diamond: at the bottom, no value; above it, negative, zero, positive; at the top, any value.', 'Un losange : en bas, aucune valeur ; au-dessus, négatif, nul, positif ; en haut, n’importe quelle valeur.'), graph([
      { id: 't', x: 230, y: 36, label: '⊤', tone: 'on' }, { id: 'n', x: 90, y: 125, label: '−' }, { id: 'z', x: 230, y: 125, label: '0' }, { id: 'p', x: 370, y: 125, label: '+' }, { id: 'b', x: 230, y: 214, label: '⊥', tone: 'dim' },
    ], [['n', 't'], ['z', 't'], ['p', 't'], ['b', 'n'], ['b', 'z'], ['b', 'p']].map(([a, b]) => e(a, b, '', { plain: true })))),
      t('The higher, the less is known. ⊤: any integer. ⊥: no value, code that is never reached.', 'Plus on monte, moins on en sait. ⊤ : n’importe quel entier. ⊥ : aucune valeur, du code jamais atteint.')),

    paths: figure(svg(640, 300, t('A tree of two tests. Three paths are possible and one is not. Two of the three can give a wrong result.', 'Un arbre de deux tests. Trois chemins sont possibles et un ne l’est pas. Deux des trois peuvent donner un résultat faux.'), `${graph([
      { id: 'r', x: 320, y: 36, label: 'i<0?', r: 28 }, { id: 'a', x: 170, y: 130, label: '≥cap?', r: 32 }, { id: 'b', x: 470, y: 130, label: '≥cap?', r: 32 },
      { id: 'c', x: 80, y: 236, label: '∅', tone: 'dim' }, { id: 'd', x: 250, y: 236, label: '✗', tone: 'warn' }, { id: 'f', x: 400, y: 236, label: '✗', tone: 'warn' }, { id: 'g', x: 560, y: 236, label: '✓', tone: 'done' },
    ], [e('r', 'a', t('yes', 'oui'), { bend: 1 }), e('r', 'b', t('no', 'non'), { bend: -1 }), e('a', 'c', t('yes', 'oui'), { tone: 'dim', bend: 1 }), e('a', 'd'), e('b', 'f', t('yes', 'oui'), { bend: 1 }), e('b', 'g')])}${text(222, 180, t('no', 'non'), 'muted', 'start')}${text(528, 180, t('no', 'non'), 'muted', 'start')}${text(80, 282, t('impossible', 'impossible'), 'muted')}${text(250, 282, 'i = −2, cap = 1', 'warn')}${text(400, 282, 'i = 2, cap = 1', 'warn')}${text(560, 282, t('always right', 'toujours juste'), 'done')}`),
      t('One formula per path, four questions to Z3. The two counterexamples are its own.', 'Une formule par chemin, quatre questions posées à Z3. Les deux contre-exemples viennent de lui.')),

    'store-buffer': figure(svg(620, 250, t('Each processor writes into its own buffer, then reads the other variable from memory, where the other write has not arrived yet.', 'Chaque processeur écrit dans son propre tampon, puis lit l’autre variable en mémoire, où l’autre écriture n’est pas encore arrivée.'),
      `${box(20, 14, 230, 60, 'CPU 0', '', 'x ← 1 ; r1 ← y')}${box(370, 14, 230, 60, 'CPU 1', '', 'y ← 1 ; r2 ← x')}${box(20, 106, 120, 42, 'x = 1', 'on')}${box(480, 106, 120, 42, 'y = 1', 'on')}${text(310, 132, t('buffers', 'tampons'), 'muted')}${box(170, 190, 280, 46, t('memory: x = 0, y = 0', 'mémoire : x = 0, y = 0'))}${arrow(80, 74, 80, 104)}${arrow(540, 74, 540, 104)}${arrow(215, 188, 215, 78, 'warn')}${arrow(405, 188, 405, 78, 'warn')}${text(226, 160, 'r1 = 0', 'warn', 'start')}${text(394, 160, 'r2 = 0', 'warn', 'end')}<path class="edge dim" stroke-dasharray="4 4" d="M80 148V213H168M540 148V213H452"/>`),
      t('Both reads come back with 0, although each write comes first in its own program.', 'Les deux lectures rendent 0, alors que chaque écriture vient en premier dans son programme.')),

    quorums: figure(svg(560, 190, t('Five servers. One group of three holds servers 1 to 3, another holds 3 to 5. Server 3 is in both.', 'Cinq serveurs. Un groupe de trois contient les serveurs 1 à 3, un autre les serveurs 3 à 5. Le serveur 3 est dans les deux.'),
      `<rect class="cell done" x="24" y="52" width="312" height="86" rx="43"/><rect class="cell on" x="224" y="44" width="312" height="102" rx="51"/>${graph([1, 2, 3, 4, 5].map((n) => ({ id: String(n), x: 80 + (n - 1) * 100, y: 95, r: 24 })), [])}${text(130, 34, t('elected A', 'ont élu A'), 'done')}${text(430, 30, t('would elect B', 'éliraient B'), 'on')}${text(280, 172, t('server 3 votes once', 'le serveur 3 ne vote qu’une fois'), 'muted')}`),
      t('Two majorities of the same group always share a member.', 'Deux majorités d’un même groupe ont toujours un membre en commun.')),
  }
}
