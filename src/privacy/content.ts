// The privacy and cookies page, in English and in French: what the site
// measures, with what, and how to say no. Facts: scripts/analytics.ts (Consent
// Mode v2, GTM-M9C3MJDZ) and public/consent.js (the banner, its 6-month choice).

import type { Lang } from '../i18n.ts'
import type { Page, Section } from '../toolpage/types.ts'

// sites that load https://devutils-org.com/du-tags.js (the same GTM container and banner)
const SUBSITES = ['aegis', 'archi-bench', 'ui-ux-bench'].map((h) => `<a href="https://${h}.devutils-org.com/">${h}.devutils-org.com</a>`).join(', ')
const repository = 'https://github.com/devutils-org/devutils-org.com'

export const CONTACT = 'devutils.org@gmail.com'
export const PUBLISHER = 'Mohamed Bekheira, Paris, France'

type Block = { id: string; label: string; title: string; body: string }

const english: Block[] = [
  {
    id: 'publisher', label: 'Who publishes the site', title: 'Who publishes this site',
    body: `<p>devutils-org.com is published by ${PUBLISHER}, the data controller for the measurement described on this page.</p>
<p>This page also covers the DevUtils project sites, which use the same measurement and the same banner: ${SUBSITES}.</p>`,
  },
  {
    id: 'measure', label: 'What is measured', title: 'What we measure, and why',
    body: `<p>The site uses <strong>Google Analytics 4</strong>, loaded through <strong>Google Tag Manager</strong>, to count visits: which pages are read, how visitors arrive, on what kind of device. The only purpose is audience measurement, to see which pages are useful.</p>
<p>There is no advertising on this site, no ad cookie, no profiling for advertising, and no data is sold or shared for marketing.</p>`,
  },
  {
    id: 'cookie-list', label: 'Cookies', title: 'Cookies, only after you agree',
    body: `<p>Until you click “Accept”, Google Analytics stores nothing on your device: consent is denied by default (Google Consent Mode v2). If you accept, these cookies are set:</p>
<ul>
<li><code>_ga</code>: tells one visitor from another, kept 13 months at most.</li>
<li><code>_ga_&lt;ID&gt;</code>: keeps the state of the current visit, kept 13 months at most.</li>
</ul>
<p>Your choice, accept or decline, is kept in your browser’s local storage under <code>du-consent</code> for 6 months. After that, the banner asks again. Each site keeps its own choice, so the banner appears once on each of them.</p>`,
  },
  {
    id: 'transfer', label: 'Transfers', title: 'Where the data goes',
    body: `<p>Measurement data is processed by Google (Google Ireland Limited, and Google LLC in the United States). Transfers to the United States rely on the EU–US Data Privacy Framework, under which Google LLC is certified. Google Analytics 4 does not log or store IP addresses.</p>`,
  },
  {
    id: 'withdraw', label: 'Change your mind', title: 'Change your mind at any time',
    body: `<p>Every page has a <a href="#cookies" data-consent-open>Cookie settings</a> link in its footer. It reopens the banner: click “Decline” and measurement stops, and the <code>_ga</code> cookies already set are deleted. Declining is as simple as accepting, and declining changes nothing about what you can read.</p>`,
  },
  {
    id: 'rights', label: 'Your rights', title: 'Your rights',
    body: `<p>Under the GDPR you can access, correct or erase data about you, object to its processing, ask to limit it, and withdraw your consent at any time. Write to <strong>${CONTACT}</strong>.</p>
<p>If you think your rights are not respected, you can complain to your data protection authority; in France, the CNIL (<a href="https://www.cnil.fr/en/complaints">cnil.fr</a>).</p>`,
  },
]

const french: Block[] = [
  {
    id: 'publisher', label: 'Éditeur', title: 'Qui édite ce site',
    body: `<p>devutils-org.com est édité par ${PUBLISHER}, responsable du traitement de la mesure d’audience décrite sur cette page.</p>
<p>Cette page vaut aussi pour les sites des projets DevUtils, qui utilisent la même mesure et le même bandeau : ${SUBSITES}.</p>`,
  },
  {
    id: 'measure', label: 'Ce qui est mesuré', title: 'Ce que nous mesurons, et pourquoi',
    body: `<p>Le site utilise <strong>Google Analytics 4</strong>, chargé par <strong>Google Tag Manager</strong>, pour compter les visites : quelles pages sont lues, d’où viennent les visiteurs, sur quel type d’appareil. La seule finalité est la mesure d’audience, pour savoir quelles pages sont utiles.</p>
<p>Il n’y a aucune publicité sur ce site, aucun cookie publicitaire, aucun profilage à des fins publicitaires, et aucune donnée n’est vendue ni partagée à des fins marketing.</p>`,
  },
  {
    id: 'cookie-list', label: 'Cookies', title: 'Des cookies, seulement avec votre accord',
    body: `<p>Tant que vous n’avez pas cliqué sur « Accepter », Google Analytics ne dépose rien sur votre appareil : le consentement est refusé par défaut (Google Consent Mode v2). Si vous acceptez, ces cookies sont déposés :</p>
<ul>
<li><code>_ga</code> : distingue un visiteur d’un autre, conservé 13 mois au plus.</li>
<li><code>_ga_&lt;ID&gt;</code> : garde l’état de la visite en cours, conservé 13 mois au plus.</li>
</ul>
<p>Votre choix, accepter ou refuser, est conservé 6 mois dans le stockage local de votre navigateur, sous la clé <code>du-consent</code>. Passé ce délai, le bandeau vous le redemande. Chaque site garde son propre choix : le bandeau s’affiche donc une fois sur chacun.</p>`,
  },
  {
    id: 'transfer', label: 'Transferts', title: 'Où vont les données',
    body: `<p>Les données de mesure sont traitées par Google (Google Ireland Limited, et Google LLC aux États-Unis). Les transferts vers les États-Unis reposent sur le Data Privacy Framework UE–États-Unis, auquel Google LLC est certifiée. Google Analytics 4 n’enregistre ni ne conserve les adresses IP.</p>`,
  },
  {
    id: 'withdraw', label: 'Changer d’avis', title: 'Changer d’avis à tout moment',
    body: `<p>Chaque page porte un lien <a href="#cookies" data-consent-open>Gérer les cookies</a> dans son pied de page. Il rouvre le bandeau : cliquez sur « Refuser » et la mesure s’arrête, et les cookies <code>_ga</code> déjà déposés sont supprimés. Refuser est aussi simple qu’accepter, et ne change rien à ce que vous pouvez lire.</p>`,
  },
  {
    id: 'rights', label: 'Vos droits', title: 'Vos droits',
    body: `<p>Le RGPD vous donne le droit d’accéder aux données qui vous concernent, de les rectifier ou de les effacer, de vous opposer à leur traitement, d’en demander la limitation et de retirer votre consentement à tout moment. Écrivez à <strong>${CONTACT}</strong>.</p>
<p>Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (<a href="https://www.cnil.fr/fr/plaintes">cnil.fr</a>).</p>`,
  },
]

export function privacyPage(lang: Lang): Page {
  const fr = lang === 'fr'
  const t = (en: string, french: string) => fr ? french : en
  const blocks = fr ? french : english
  const sections: Section[] = blocks.map((b, i) => ({
    type: 'html', id: b.id, scene: b.id, class: 'blog-article',
    eyebrow: `${String(i + 1).padStart(2, '0')} / ${b.label.toUpperCase()}`,
    title: [b.title, ''], text: '', mark: { opacity: 0.12 },
    body: `<div class="blog-prose">${b.body}</div>`,
  }))
  return {
    lang,
    meta: { id: 'privacy', name: t('Privacy', 'Confidentialité'), line: t('What the site measures, and how to say no.', 'Ce que le site mesure, et comment refuser.'), color: '#82e9ff', repoUrl: repository, license: 'MIT / Apache-2.0' },
    nav: blocks.map((b): [string, string] => [b.label, `#${b.id}`]),
    hero: {
      title: [t('Privacy and cookies.', 'Confidentialité et cookies.'), t('Measured only if you agree.', 'Mesuré seulement si vous acceptez.')],
      copy: t('Audience measurement, nothing else.<br />No ads, no resale, and a no that is easy to say.', 'De la mesure d’audience, rien d’autre.<br />Pas de publicité, pas de revente, et un refus facile à donner.'),
      primary: t('Read the details', 'Lire le détail'),
    },
    sections,
    footer: t('What the site measures, and how to say no.', 'Ce que le site mesure, et comment refuser.'),
  }
}
