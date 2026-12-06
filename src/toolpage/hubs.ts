import type { Lang } from '../i18n.ts'
import type { Page } from './types.ts'
import { icon } from '../html.ts'
import { LIBRARY_PUBLISHED } from '../features.ts'
export function hubPage(kind:'about',lang:Lang):Page {
  const fr=lang==='fr',prefix=fr?'/fr':''
  const t=(en:string, french:string)=>fr?french:en
  const meta={id:kind,name:t('About','À propos'),line:t('Small tools. Honest answers.','Petits outils. Réponses honnêtes.'),color:'#b7a0ff',license:'MIT / Apache-2.0',repoUrl:'https://github.com/devutils-org/devutils-org.com'}
  return {
    lang,meta,nav:[[t('The project','Le projet'),'#overview'],[t('Explore','Explorer'),'#explore']],
    hero:{title:[t('Understand the machine.','Comprendre la machine.'),t('Show the work.','Montrer les preuves.')],copy:t('Linux tools and computing knowledge.<br />Open work, documented evidence.','Des outils Linux et des savoirs.<br />Un travail ouvert et documenté.'),primary:t('Find the project on GitHub','Retrouver le projet sur GitHub')},
    sections:[
      {type:'intro',id:'overview',scene:'overview',eyebrow:t('ABOUT DEVUTILS','À PROPOS DE DEVUTILS'),title:[t('Build. Explain.','Construire. Expliquer.'),t('Make it inspectable.','Rendre vérifiable.')],text:t('The site connects tools you can use with explanations you can explore and evidence you can inspect.','Le site relie des outils à utiliser, des explications à explorer et des preuves à examiner.'),columns:[
        [t('Tools with a purpose.','Des outils avec un rôle.'),t('Separate tools address observation, explanations, portability, packages and homelabs.','Des outils distincts abordent l’observation, les explications, la portabilité, les paquets et les homelabs.')],
        ...(LIBRARY_PUBLISHED ? [[t('A library in progress.','Une bibliothèque en construction.'),t('The AI-generated library maps computing from matter to software. Its editorial notes and verification records describe the checks and work still needed.','La bibliothèque générée par IA relie la matière au logiciel. Ses notes éditoriales et fiches de vérification indiquent les contrôles et le travail restant.')] as [string,string]] : []),
        [t('Contributions with evidence.','Des contributions documentées.'),t('Project records distinguish proposed fixes, measured results and upstream status.','Les dossiers distinguent les correctifs proposés, les résultats mesurés et leur statut en amont.')],
      ]},
      {type:'html',id:'explore',scene:'explore',eyebrow:t('LOOK CLOSER','POUR ALLER PLUS LOIN'),title:[t('Behind the pages.','Derrière les pages.'),t('The identity and the method.','L’identité et la méthode.')],text:LIBRARY_PUBLISHED?t('Explore the visual language of the site and how the library presents its provenance.','Découvrez le langage visuel du site et la façon dont la bibliothèque présente l’origine de ses contenus.'):t('Explore the visual language of the site.','Découvrez le langage visuel du site.'),body:`<div class="hub-links"><a class="glass" href="${prefix}/design/"><h3>${t('Design & identity','Design et identité')}</h3><p>${t('The mark, the glass, the colours and the typography.','Le logo, le verre, les couleurs et la typographie.')}</p>${icon('arrow-up-right')}</a>${LIBRARY_PUBLISHED?`<a class="glass" href="${prefix}/library/#editorial-note"><h3>${t('How the library is written','Comment la bibliothèque est rédigée')}</h3><p>${t('AI provenance, sources, verification and progressive corrections.','Origine IA, sources, vérification et corrections progressives.')}</p>${icon('arrow-up-right')}</a>`:''}</div>`},
      {type:'start',id:'start',scene:'start',eyebrow:t('THE PROJECT','LE PROJET'),title:[t('Explore the work.','Explorer le travail.'),t('Follow its progress.','Suivre son évolution.')],text:t('Find the repositories and ongoing work in the devutils organization.','Retrouvez les dépôts et le travail en cours dans l’organisation devutils.'),small:t('Original code is MIT or Apache-2.0; third-party sources keep their own terms.','Le code original est sous MIT ou Apache-2.0 ; les sources tierces conservent leurs propres conditions.'),actions:`<a class="primary" href="https://github.com/devutils-org">GitHub ${icon('arrow-up-right')}</a>`},
    ],
  }
}
