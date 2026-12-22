// The security lens: the stack seen from cybersecurity. Its kinds of node,
// their colours and every sentence of the page; the data is in data.*.json.

import type { Lang } from '../i18n.ts'
import type { LensConfig } from '../lens/types.ts'

export const securityConfig: LensConfig = {
  view: 'security',
  storageKey: 'devutils-security-quiz-2',
  startNode: 'l13-arp-spoofing',
  kinds: [
    { key: 'attaque', color: '#ff8fab', en: ['Attacks', 'Attack'], fr: ['Attaques', 'Attaque'] },
    { key: 'faille', color: '#f2c46d', en: ['Flaws', 'Flaw'], fr: ['Failles', 'Faille'] },
    { key: 'defense', color: '#5fe0b5', en: ['Defences', 'Defence'], fr: ['Défenses', 'Défense'] },
    { key: 'pratique', color: '#a9abff', en: ['Practices', 'Practice'], fr: ['Pratiques', 'Pratique'] },
    { key: 'concept', color: '#82e9ff', en: ['Prerequisites', 'Prerequisite'], fr: ['Notions', 'Notion à connaître'] },
  ],
  sides: [{ key: 'attack', label: ['Attacker', 'Côté attaque'] }, { key: 'defense', label: ['Defender', 'Côté défense'] }],
  counters: [['Countered by', 'Contré par'], ['Protects against', 'Protège contre']],
  discipline: ['Security', 'Sécurité'],
  words: (lang: Lang) => {
    const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
    return {
      title: t('Security, layer by layer.', 'La sécurité, couche par couche.'),
      lede: t('Where security acts on each layer of the stack: the attacks, flaws, defences and practices that live there, what to know before practising each one, and the specialties they lead to. To explore security far and wide before choosing a branch.', 'Où la sécurité intervient sur chaque couche de la pile : les attaques, failles, défenses et pratiques qui y vivent, ce qu’il faut connaître avant de pratiquer chacune, et les spécialités où elles mènent. Pour explorer la sécurité en long et en large avant de choisir une branche.'),
      graphTitle: t('The graph', 'Le graphe'),
      graphIntro: t('Each large circle is a layer; each dot is an attack, a flaw, a defence, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est une attaque, une faille, une défense, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.'),
      graphCaption: t('Graph of security techniques by layer; the list below holds the same data', 'Graphe des techniques de sécurité par couche ; la liste plus bas donne les mêmes données'),
      search: t('Find: ARP, ROP, XSS, Kerberos…', 'Chercher : ARP, ROP, XSS, Kerberos…'),
      layersTitle: t('Where security acts', 'Où la sécurité intervient'),
      layersIntro: t('The weight of security on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what an attacker and a defender do there, and the specialties that work on it. The coloured bar is the share of each kind of node. Only practise on your own machines, on platforms made for it, or within a scope you are authorised in writing to test.', 'La place de la sécurité sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’y font un attaquant et un défenseur, et les spécialités qui y travaillent. La barre de couleur donne la part de chaque type de nœud. Ne pratique que sur tes machines, sur des plateformes prévues pour, ou dans un périmètre autorisé par écrit.'),
      specsIntro: t('Fifteen branches, each with its day-to-day work, what the 42 common core already gives, the 42 projects that lead to it, first steps and the market. The number counts the nodes of the graph that belong to it.', 'Quinze branches, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets 42 qui y mènent, les premières étapes et le marché. Le chiffre compte les nœuds du graphe qui relèvent de la branche.'),
    }
  },
}
