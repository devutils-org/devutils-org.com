import type { Lang } from '../i18n.ts'
import evidence from './rug-evidence.json' with { type: 'json' }
import parsing from '../../public/contributions/rug/parsing.json' with { type: 'json' }
import construction from '../../public/contributions/rug/construction.json' with { type: 'json' }
import zmlEvidence from './zml-evidence.json' with { type: 'json' }
import kyberEvidence from './kyber-evidence.json' with { type: 'json' }

// Add a reviewed project here, then register its bilingual detail page in pages.ts.
// Statuses are an explicitly dated snapshot, never an assertion of live PR state.
// `upstream: false` means the PRs are open on a personal fork for review and
// nothing has been proposed to the project itself yet.
export const projects = [{
  slug: 'rug', name: 'RUG', language: 'C++98', repository: evidence.repository,
  kind: { en: 'PARSER GENERATOR', fr: 'GÉNÉRATEUR DE PARSEURS' },
  activities: { en: ['Portability', 'Robustness', 'Diagnostic fix', 'Performance'], fr: ['Portabilité', 'Robustesse', 'Correctif de diagnostic', 'Performance'] },
  description: {
    en: 'A byte-oriented ABNF parser generator and LALR(1) runtime. An audit, a diagnostic fix and two independently measured optimizations.',
    fr: 'Un générateur de parseurs ABNF et un runtime LALR(1) orientés octets. Un audit, un correctif de diagnostic et deux optimisations mesurées séparément.',
  },
  proposals: evidence.pullRequests.length, upstream: true,
}, {
  slug: 'zml', name: 'ZML', language: 'Zig', repository: zmlEvidence.repository,
  kind: { en: 'AI INFERENCE STACK', fr: 'PILE D’INFÉRENCE IA' },
  activities: { en: ['Performance', 'Export fixes', 'Tests', 'Portability'], fr: ['Performance', 'Correctifs d’export', 'Tests', 'Portabilité'] },
  description: {
    en: 'An inference stack built on Zig, MLIR and XLA. Two CPU optimizations make Qwen3.5-0.8B decode 4.8× faster with the same tokens, plus export fixes, tests and documentation.',
    fr: 'Une pile d’inférence construite sur Zig, MLIR et XLA. Deux optimisations CPU rendent le décodage de Qwen3.5-0.8B 4,8 fois plus rapide avec les mêmes tokens, plus des correctifs d’export, des tests et de la documentation.',
  },
  proposals: zmlEvidence.pullRequests.length, upstream: false,
}, {
  slug: 'kyber', name: 'Kyber', language: 'Rust · C', repository: kyberEvidence.repository,
  kind: { en: 'LOW-LATENCY REMOTE CONTROL', fr: 'CONTRÔLE À DISTANCE BASSE LATENCE' },
  activities: { en: ['Performance', 'Reliability', 'Configuration', 'Documentation'], fr: ['Performance', 'Fiabilité', 'Configuration', 'Documentation'] },
  description: {
    en: 'Very-low-latency remote control built on FFmpeg, VLC and QUIC. Capture on virtual X servers back to 60 fps with 4× lower latency, fixes for audio-less hosts, bitrate and configuration, and a corrected Linux guide.',
    fr: 'Du contrôle à distance à très basse latence construit sur FFmpeg, VLC et QUIC. La capture sur serveur X virtuel revient à 60 i/s avec une latence divisée par 4, plus des correctifs pour les machines sans audio, le bitrate et la configuration, et un guide Linux corrigé.',
  },
  proposals: kyberEvidence.pullRequests.length, upstream: false,
}]

export const projectRoute = (slug: string, lang: Lang) => `${lang === 'fr' ? '/fr' : ''}/contributions/${slug}/`
export const contributionsRoute = (lang: Lang) => `${lang === 'fr' ? '/fr' : ''}/contributions/`
export const parsingRange = [Math.min(...parsing.map(r => (1 - r.ratio_candidate_over_baseline) * 100)), Math.max(...parsing.map(r => (1 - r.ratio_candidate_over_baseline) * 100))]
export const constructionRange = [Math.min(...construction.map(r => 1 / r.ratio)), Math.max(...construction.map(r => 1 / r.ratio))]
export { evidence, parsing, construction, zmlEvidence, kyberEvidence }
