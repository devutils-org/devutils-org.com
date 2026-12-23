// The performance page at build time: three investigations, the bend that explains
// the first, four requests taken apart, where to look on a machine, settings whose
// effect was measured (Omniscient, docs/scenarios/vertical.md and advice.md), how
// long things take, then one card per notion through the doc page renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { performanceConfig, performanceWords } from './config.ts'
import { BEFORE, LADDER, PARIS_NEW_YORK } from './measured.ts'

const html = String.raw
export const performanceData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData

// 74.8 ns → "75 ns"
export function duration(ns: number, lang: Lang) {
  const [v, u] = ns < 1e3 ? [ns, 'ns'] : ns < 1e6 ? [ns / 1e3, 'µs'] : [ns / 1e6, 'ms']
  return `${v.toLocaleString(lang, { maximumFractionDigits: v < 9.95 ? 1 : 0 })} ${u}`
}
// the same length with one nanosecond stretched to one second
export function stretched(ns: number, lang: Lang) {
  const units: [number, string, string][] = [[1, 'second', 'seconde'], [60, 'minute', 'minute'], [3600, 'hour', 'heure'], [86400, 'day', 'jour'], [365.25 * 86400, 'year', 'an']]
  const [size, en, fr] = units.findLast(([s]) => ns >= s * 0.95)!
  const n = ns / size, shown = n < 9.5 && size > 1 ? Math.round(n * 10) / 10 : Math.round(n)
  return `${shown.toLocaleString(lang)} ${lang === 'fr' ? fr : en}${shown >= 2 || (lang === 'en' && shown !== 1) ? 's' : ''}`
}

function bend(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const x = (r: number) => 60 + r * 5.9, y = (ms: number) => 270 - ms * 1.2
  const line = (k: 1 | 2) => BEFORE.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)} ${y(p[k]).toFixed(1)}`).join('')
  const [, p50, p99] = BEFORE.at(-1)!
  const n = (v: number) => Math.round(v).toLocaleString(lang)
  return html`<figure class="perf-bend">
    <svg viewBox="0 0 740 320" role="img" aria-label="${t('Latency against load. From 10 to 100 requests per second, the median goes from 10 to 27 ms and the p99 from 19 to 204 ms.', 'Latence selon la charge. De 10 à 100 requêtes par seconde, la médiane passe de 10 à 27 ms et le p99 de 19 à 204 ms.')}">
      ${[0, 50, 100, 150, 200].map((v) => `<path class="grid" d="M60 ${y(v)}H652"/><text x="50" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')}
      ${[10, 30, 50, 70, 90].map((v) => `<text x="${x(v)}" y="296" text-anchor="middle">${v}</text>`).join('')}
      <path class="p50" d="${line(1)}"/><path class="p99" d="${line(2)}"/>
      ${BEFORE.map((p) => `<circle class="p50" cx="${x(p[0])}" cy="${y(p[1])}" r="3.5"/><circle class="p99" cx="${x(p[0])}" cy="${y(p[2])}" r="3.5"/>`).join('')}
      <text class="p99" x="${x(100) + 12}" y="${y(p99) + 5}">p99 ${n(p99)}</text><text class="p50" x="${x(100) + 12}" y="${y(p50) + 5}">p50 ${n(p50)}</text>
    </svg>
    <figcaption>${t('Milliseconds, against requests per second, before the index was added.', 'Millisecondes, selon le nombre de requêtes par seconde, avant l’ajout de l’index.')}</figcaption>
  </figure>`
}

export function performanceHtml(lang: Lang) {
  const w = performanceWords(lang)
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const section = (id: string, title: string, intro: string, body: string) => html`<section class="sec-chapter" id="${id}" aria-labelledby="${id}-title">
    <div class="sec-head"><h2 id="${id}-title">${title}</h2><p>${intro}</p></div>
    ${body}
  </section>`
  const table = (cls: string, head: string[], rows: string[][]) => html`<div class="po-table ${cls}"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c, i) => `<td data-label="${head[i + 1]}"><div>${c}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  const card = (id: string, en: string, fr: string) => `<a href="#perf-${id}">${t(en, fr)}</a>`

  const queue = section('bend', t('Why it was only slow at rush hour', 'Pourquoi seulement aux heures de pointe'),
    t(`Each request asked for the same nine milliseconds of work all along. What grew is the ${card('queueing', 'queue', '')}: the busier the thread, the more often a newcomer finds it taken. The median hardly moves, the p99 takes off.`, `Chaque requête demandait depuis le début les mêmes neuf millisecondes de travail. Ce qui a grandi, c’est la ${card('queueing', '', 'file d’attente')} : plus le thread est occupé, plus souvent celui qui arrive le trouve pris. La médiane bouge à peine, le p99 décolle.`), bend(lang))

  const c = (s: string) => `<code>${s}</code>`
  const omn = `<a href="${lang === 'fr' ? '/fr' : ''}/tools/omn/">Omniscient</a>`
  const n = (v: number) => v.toLocaleString(lang, { maximumFractionDigits: 1 })
  const ms = (v: number) => `${n(v)} ms`, pc = (v: number) => `${n(v)}${lang === 'fr' ? ' ' : ''}%`
  const where = section('where', t('Where to look on a Linux machine', 'Où regarder sur une machine Linux'),
    t(`One row per resource, three questions each: this is the ${card('use-method', 'USE method', '')}. Start with errors, then with what waits.`, `Une ligne par ressource, trois questions pour chacune : c’est la ${card('use-method', '', 'méthode USE')}. Commencer par les erreurs, puis par ce qui attend.`),
    table('perf-use', [t('Resource', 'Ressource'), t('How full is it?', 'Est-elle pleine ?'), t('Is anyone waiting?', 'Quelqu’un attend-il ?'), t('Any errors?', 'Des erreurs ?')], [
      [card('cpu-saturation', 'Processor', 'Processeur'), `${c('mpstat -P ALL 1')} ${t('CPU by CPU', 'CPU par CPU')}`, `${c('vmstat 1')} ${t('r above the number of CPUs', 'r au-dessus du nombre de CPU')}`, `${c('dmesg')} ${t('overheating, faulty core', 'surchauffe, cœur défaillant')}`],
      [card('memory-pressure', 'Memory', 'Mémoire'), `${c('free -m')} ${t('the “available” column', 'la colonne « available »')}`, `${c('vmstat 1')} ${t('si and so other than 0', 'si et so différents de 0')}`, `${c('dmesg')} ${t('processes killed', 'processus tués')}`],
      [card('disk-io', 'Disks', 'Disques'), `${c('iostat -xz 1')} ${t('%util, for a hard disk', '%util, pour un disque dur')}`, `${c('iostat -xz 1')} ${t('aqu-sz and await', 'aqu-sz et await')}`, `${c('smartctl -a')} ${t('worn or damaged disk', 'disque usé ou abîmé')}`],
      [card('network', 'Network', 'Réseau'), `${c('sar -n DEV 1')} ${t('against the link’s speed', 'comparé à la vitesse du lien')}`, `${c('nstat')} ${t('retransmissions, overflowing queues', 'retransmissions, files qui débordent')}`, `${c('ip -s link')} ${t('errors, dropped packets', 'erreurs, paquets jetés')}`],
      [card('locks', 'Locks', 'Verrous'), `${c('offcputime -p')} ${t('stacks of sleeping threads', 'piles des threads endormis')}`, `${c('perf trace -s')} ${t('time spent in futex', 'temps passé dans futex')}`, t('In the program: timeouts, deadlocks', 'Dans le programme : délais dépassés, interblocages')],
      [card('cpu-quota', 'Container limits', 'Limites du conteneur'), `${c('cpu.stat')} ${t('usage_usec against the limit', 'usage_usec comparé à la limite')}`, `${c('cpu.stat')} nr_throttled`, `${c('memory.events')} oom_kill`],
      [card('connection-pool', 'Connection pool', 'Pool de connexions'), t('Connections in use out of the total', 'Connexions prises sur le total'), t('Time spent getting one', 'Temps passé à en obtenir une'), t('Refusals, timeouts', 'Refus, délais dépassés')],
    ]))

  const same = section('same', t('Four slow requests, four causes', 'Quatre requêtes lentes, quatre causes'),
    t(`Four requests to the same server, each delayed on purpose in its own way. From outside, all anyone sees is a wait. ${omn} follows each one through the kernel and finds where its time went. This is what tells you which card to open next.`, `Quatre requêtes au même serveur, chacune retardée exprès à sa façon. De l’extérieur, on ne voit qu’une attente. ${omn} suit chacune dans le noyau et retrouve où son temps est passé. C’est ce qui dit quelle fiche ouvrir ensuite.`),
    table('perf-same', [t('What was done to it', 'Ce qu’on lui a fait'), t('Duration', 'Durée'), t('Where the time was found', 'Où le temps a été retrouvé')], [
      [t('Another thread holds a lock for 40 ms', 'Un autre thread garde un verrou 40 ms'), ms(40.12), `${pc(99.8)} ${t(`waiting for the ${card('locks', 'lock', '')}`, `à attendre le ${card('locks', '', 'verrou')}`)}`],
      [t('It reads 64 pages missing from memory', 'Elle lit 64 pages absentes de la mémoire'), ms(9.86), `${pc(91.1)} ${t(`waiting for the ${card('disk-io', 'disk', '')}`, `à attendre le ${card('disk-io', '', 'disque')}`)}, ${pc(6.8)} ${t('computing', 'à calculer')}`],
      [t('The client pauses for 30 ms while sending it', 'Le client s’arrête 30 ms en l’envoyant'), ms(30.11), `${pc(99.9)} ${t(`receiving, on the ${card('network', 'network', '')} side`, `à la recevoir, côté ${card('network', '', 'réseau')}`)}`],
      [t('The client reads the answer slowly', 'Le client lit la réponse lentement'), ms(33.2), `${pc(99)} ${t('sending the answer: the server can do nothing about it', 'à envoyer la réponse : le serveur n’y peut rien')}`],
    ]))

  const settings = section('settings', t('Linux settings: what they really change', 'Réglages Linux : ce qu’ils changent vraiment'),
    t(`Lists of “magic” settings go round without measurements. These were measured while building ${omn}, on a desktop or in virtual machines, each in the situation where it matters. Outside that situation, leave them alone.`, `Des listes de réglages « magiques » circulent sans mesure. Ceux-ci ont été mesurés en construisant ${omn}, sur une machine de bureau ou dans des machines virtuelles, chacun dans la situation où il compte. En dehors, ne pas y toucher.`),
    table('perf-set', [t('The situation', 'La situation'), t('The setting', 'Le réglage'), t('Before → after', 'Avant → après')], [
      [t('Four threads confined to one processor', 'Quatre threads enfermés sur un processeur'), `${c('taskset -c 0-3')} ${t('instead of', 'au lieu de')} 0`, '768 → 193 ms'],
      [t('The network card interrupts the processor doing the work', 'La carte réseau interrompt le processeur qui travaille'), `${c('/proc/irq/N/smp_affinity')} ${t('to another processor', 'vers un autre processeur')}`, '889 → 386 ms'],
      [t('Files read in order, readahead turned off', 'Fichiers lus dans l’ordre, lecture anticipée coupée'), `${c('read_ahead_kb')} ${t('back to its default', 'remis à sa valeur d’origine')}`, `334 → 50 ms <small>btrfs</small><br>354 → 164 ms <small>ext4</small>`],
      [t('A slow client, and data piling up in the kernel', 'Un client lent, et des données qui s’entassent dans le noyau'), `${c('tcp_notsent_lowat')} ${t('at 128 KiB', 'à 128 Kio')}`, t('220 → 31 ms of waiting; same total duration', '220 → 31 ms d’attente ; même durée totale')],
      [t('A container short of memory for a moment', 'Un conteneur à court de mémoire un instant'), `${c('memory.swap.max')} ${t('above 0', 'au-dessus de 0')}`, t('killed in 0.1 s → finishes in 0.7 s', 'tué en 0,1 s → termine en 0,7 s')],
      [t('Huge pages, on fragmented memory', 'Pages géantes, sur une mémoire morcelée'), `${c('transparent_hugepage/defrag')} ${t('at madvise', 'à madvise')}`, `166 → 17 ms <small>Arch</small><br>170 → 203 ms <small>Debian</small>`],
      [t('Keeping a program out of swap', 'Garder un programme hors du swap'), c('vm.swappiness'), t('no steady effect with the memory management now enabled by default', 'aucun effet régulier avec la gestion de mémoire activée par défaut aujourd’hui')],
    ]))

  const rows = [...LADDER, { ns: PARIS_NEW_YORK, en: 'Paris to New York and back, at best', fr: 'Paris – New York et retour, au mieux' }]
  const ladder = section('ladder', t('How long things take', 'Combien de temps prennent les choses'),
    t('A nanosecond means nothing to anyone. So let one last a second. Measured on the same machine as the investigation, except the last row, computed from the speed of light in fibre.', 'Une nanoseconde ne parle à personne. Faisons-la donc durer une seconde. Mesuré sur la même machine que l’enquête, sauf la dernière ligne, calculée d’après la vitesse de la lumière dans la fibre.'),
    table('perf-ladder', [t('Operation', 'Opération'), t('Real time', 'Temps réel'), t('If 1 ns lasted 1 s', 'Si 1 ns durait 1 s')], rows.map((r) => [r[lang], duration(r.ns, lang), stretched(r.ns, lang)])))

  // the story and the cards come from one renderer; the page's own sections go between them
  const doc = docMain(performanceConfig, performanceData(lang), lang)
  const at = doc.indexOf('<section class="sec-chapter" id="catalog"')
  return stackHtml('performance', lang, { title: w.title, lede: w.lede, main: doc.slice(0, at) + queue + same + where + settings + ladder + doc.slice(at) })
}
