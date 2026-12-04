// La page Aegis en français : la même que aegis.ts, section pour section.

import { icon } from '../html.ts'
import type { Page } from './types.ts'
import { AEGIS } from './aegis.ts'

export default {
  lang: 'fr',
  meta: {
    id: 'aegis',
    name: 'Aegis',
    line: 'Un ordonnanceur CPU Linux expérimental.',
    color: '#ffb38f',
    repoUrl: 'https://github.com/devutils-org/aegis-site',
    license: '',
  },
  nav: [['Le projet', '#overview'], ['Son site', '#start']],
  hero: {
    title: ['Un ordonnanceur,', 'mesuré.'],
    copy: 'Aegis, un ordonnanceur CPU Linux expérimental.<br />sched_ext, eBPF et Rust.',
    primary: 'Ouvrir le site d’Aegis',
  },
  sections: [
    {
      type: 'intro',
      id: 'overview',
      scene: 'overview',
      eyebrow: 'RECHERCHE / ORDONNANCEMENT LINUX',
      title: ['Quelle tâche passe ensuite,', 'et sur quel CPU.'],
      text: 'Aegis remplace la politique d’ordonnancement CPU du noyau par une politique chargée à chaud via sched_ext, et la compare à EEVDF, l’ordonnanceur par défaut de Linux.',
      columns: [
        ['sched_ext et eBPF.', 'La politique est un programme eBPF, piloté depuis Rust, que le noyau charge via sched_ext pendant qu’il tourne.'],
        ['Mesuré face à EEVDF.', 'Des campagnes de latence et de débit, avec leurs identifiants, leurs médianes et les décisions qu’elles ont entraînées.'],
        ['Son propre site.', 'Les mesures, les pistes et les limites sont publiées sur un site dédié, en français et en anglais.'],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'LE SITE D’AEGIS',
      title: ['Lire les mesures', 'là où elles vivent.'],
      text: 'Chaque campagne, graphique et décision se trouve sur le site d’Aegis.',
      small: 'Expérimental : pas pour des machines de production',
      actions: `<a class="primary" href="${AEGIS}">Ouvrir le site d’Aegis ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/fr/tools/">Tous les outils</a>`,
    },
  ],
  footer: 'Un ordonnanceur CPU Linux expérimental',
} satisfies Page
