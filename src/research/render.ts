// The research-methodology page at build time (src/foundations/page.ts): the lab, with
// its results and its files, and the templates, between the journey and the cards.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import type { Own } from '../doc/manual.ts'
import { foundationHtml, table } from '../foundations/page.ts'
import { researchConfig } from './config.ts'

export const researchData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData

const FILES = '/library/research-methodology/files'

function lab(lang: Lang): Own {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const file = (path: string) => `<a href="${FILES}/lab/${path}" download><code>${path.replace(/^data\/(excluded)[^/]*/, '$1').replace(/^data\//, '')}</code></a>`
  const results = table([t('Compared with the default policy', 'Par rapport à la politique par défaut'), t('p99 lateness', 'Retard p99'), t('Throughput', 'Débit'), t('What can be said', 'Ce qu’on peut dire')], [
    ['<code>nice 19</code>', t('×0.087 [0.037, 0.212]', '×0,087 [0,037 ; 0,212]'), t('×0.994 [0.977, 1.006]', '×0,994 [0,977 ; 1,006]'), t('p99 divided by about 11. A loss of throughput above 2% is not ruled out.', 'p99 divisé par 11 environ. Une perte de débit de plus de 2 % n’est pas exclue.')],
    ['<code>SCHED_BATCH</code>', t('×0.988 [0.358, 2.678]', '×0,988 [0,358 ; 2,678]'), t('×1.004 [0.999, 1.010]', '×1,004 [0,999 ; 1,010]'), t('<b>Uncertain</b> on the p99. Negative on throughput: any difference stays within 2%.', '<b>Incertain</b> sur le p99. Négatif sur le débit : l’écart éventuel reste sous 2 %.')],
    [t('<code>SCHED_BATCH</code>, half the threads', '<code>SCHED_BATCH</code>, moitié moins de threads'), t('×0.070 [0.032, 0.165]', '×0,070 [0,032 ; 0,165]'), t('×1.003 [0.997, 1.009]', '×1,003 [0,997 ; 1,009]'), t('<b>Invalid comparison</b>: two things changed at once.', '<b>Comparaison invalide</b> : deux choses ont changé à la fois.')],
  ])
  const files = table([t('File', 'Fichier'), t('What it holds', 'Ce qu’il contient')], [
    [file('README.md'), t('how to redo the analysis, then the measurement; how to read the results', 'comment refaire l’analyse, puis la mesure ; comment lire les résultats')],
    [file('protocol.md'), t('hypotheses, metrics, exclusion and verdict rules, and the amendment', 'hypothèses, métriques, règles d’exclusion et de verdict, et l’amendement')],
    [`${file('probe.c')} ${file('run.py')}`, t('the program that measures, and the campaign: 14 rounds in random order', 'le programme qui mesure, et la campagne : 14 tours dans un ordre tiré au hasard')],
    [`${file('analyze.py')} ${file('data/results.txt')}`, t('the analysis, and the text it must print', 'l’analyse, et le texte qu’elle doit afficher')],
    [`${file('data/runs.jsonl.gz')} ${file('data/provenance.json')}`, t('the 134,400 lateness values, and the machine that produced them', 'les 134 400 retards mesurés, et la machine qui les a produits')],
    [`${file('sweep.py')} ${file('data/sweep.json')}`, t('the exploratory series, from 0 to 96 threads', 'la série exploratoire, de 0 à 96 threads')],
    [`${file('data/excluded-loaded-start/runs.jsonl.gz')} ${file('data/excluded-loaded-start/results.txt')}`, t('the campaign set aside: it began at a load of 7.8, against the protocol', 'la campagne écartée : elle a commencé à une charge de 7,8, contre le protocole')],
    [file('data/pilot-timerslack.jsonl'), t('the pilot that caught the probe measuring a timer setting', 'le pilote qui a surpris la sonde à mesurer un réglage de minuteur')],
  ])
  return { id: 'lab', name: t('Mini-lab: does the policy of background tasks change anything?', 'Mini-lab : la politique des tâches de fond change-t-elle quelque chose ?'), lead: t('Four small tasks each wake every 2 ms beside 48 computing threads. Three results to interpret before reading the last column.', 'Quatre petites tâches se réveillent chacune toutes les 2 ms, à côté de 48 threads de calcul. Trois résultats à interpréter avant de lire la dernière colonne.'), body:
    `${results}<p>${t('Ratio to the default policy, 95% bootstrap interval over 14 rounds, 26 December 2026. Ryzen 9 3900X (24 CPUs), Linux 7.3.7, EEVDF, frequency scaling on. One machine, and threads that never sleep: another load may give another answer.', 'Rapport à la politique par défaut, intervalle bootstrap à 95 % sur 14 tours, 26 décembre 2026. Ryzen 9 3900X (24 CPU), Linux 7.3.7, EEVDF, fréquence variable. Une seule machine, et des threads qui ne dorment jamais : une autre charge peut donner une autre réponse.')}</p>
    <p>${t('To redo it, Linux, Python 3.9 and a C compiler are enough; nothing runs as root. Keep the folders as they are (<code>data</code> beside the scripts).', 'Pour le refaire, il suffit de Linux, de Python 3.9 et d’un compilateur C ; rien ne tourne en root. Garde les dossiers tels quels (<code>data</code> à côté des scripts).')}</p>${files}` }
}

function templates(lang: Lang): Own {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const link = (id: string, l: Lang) => `<a href="${FILES}/templates/${id}.${l}.md" download hreflang="${l}">${l === 'fr' ? 'Français' : 'English'}</a>`
  const row = (id: string, name: string, use: string) => [name, use, `${link(id, lang)} · ${link(id, lang === 'fr' ? 'en' : 'fr')}`]
  return { id: 'templates', name: t('Five templates', 'Cinq modèles'), lead: t('Markdown files to copy into a repository and fill in.', 'Des fichiers Markdown à copier dans un dépôt et à remplir.'), body:
    table([t('Template', 'Modèle'), t('When to use it', 'Quand s’en servir'), t('Download', 'Télécharger')], [
      row('paper-reading', t('Paper reading sheet', 'Fiche de lecture d’article'), t('for every paper that passes the first reading', 'pour chaque article qui passe le premier tri')),
      row('experiment-protocol', t('Experiment protocol', 'Protocole d’expérience'), t('before the first measurement', 'avant la première mesure')),
      row('lab-notebook', t('Lab notebook', 'Carnet de laboratoire'), t('the same day, one entry per attempt', 'le jour même, une entrée par essai')),
      row('reproducible-report', t('Reproducible report', 'Rapport reproductible'), t('when the results are in', 'quand les résultats sont là')),
      row('publication-checklist', t('Checklist before publication', 'Liste de contrôle avant publication'), t('before anyone else sees it', 'avant que quelqu’un d’autre le voie')),
    ]) }
}

export const researchHtml = (lang: Lang) => foundationHtml('research', researchConfig, researchData(lang), lang, { name: ['To do it yourself', 'Pour le faire soi-même'], items: (l) => [lab(l), templates(l)] })
