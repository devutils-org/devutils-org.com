// What the build writes into each page before it ships (scripts/prerender.ts):
// per page of src/pages.ts, the HTML of each element to fill, by id. Built for
// Node with `vite build --ssr`.

import { pages as registry } from './pages.ts'
import { homeHtml } from './home.ts'
import { toolPageHtml } from './toolpage/render.ts'
import omn from './omn/page.ts'
import atfq from './toolpage/atfq.ts'
import distroproof from './toolpage/distroproof.ts'
import xpac from './toolpage/xpac.ts'
import vmanyware from './toolpage/vmanyware.ts'
import together from './toolpage/together.ts'
import archiBench from './toolpage/archi-bench.ts'
import aegis from './toolpage/aegis.ts'
import uiUxBench from './toolpage/ui-ux-bench.ts'
import design from './toolpage/design.ts'
import omnFr from './omn/page.fr.ts'
import atfqFr from './toolpage/atfq.fr.ts'
import distroproofFr from './toolpage/distroproof.fr.ts'
import xpacFr from './toolpage/xpac.fr.ts'
import vmanywareFr from './toolpage/vmanyware.fr.ts'
import togetherFr from './toolpage/together.fr.ts'
import archiBenchFr from './toolpage/archi-bench.fr.ts'
import aegisFr from './toolpage/aegis.fr.ts'
import uiUxBenchFr from './toolpage/ui-ux-bench.fr.ts'
import designFr from './toolpage/design.fr.ts'

import about from './toolpage/about.ts'
import aboutFr from './toolpage/about.fr.ts'

import contributions from './contributions/index.ts'
import contributionsFr from './contributions/index.fr.ts'
import rug from './contributions/rug.ts'
import rugFr from './contributions/rug.fr.ts'
import zml from './contributions/zml.ts'
import zmlFr from './contributions/zml.fr.ts'
import kyber from './contributions/kyber.ts'
import kyberFr from './contributions/kyber.fr.ts'

import { blogPage, minishellPage } from './blog/content.ts'
import { stackHtml } from './stack/render.ts'
import { makingHtml } from './making/render.ts'
import { securityHtml } from './security/render.ts'
import { systemsHtml } from './systems/render.ts'
import { sysdesignHtml } from './sysdesign/render.ts'
import { uxHtml } from './ux/render.ts'
import { productHtml } from './product/render.ts'
import { aiHtml } from './ai/render.ts'
import { embeddedHtml } from './embedded/render.ts'
import { infraHtml } from './infra/render.ts'
import { architectureHtml } from './architecture/render.ts'
import { sysarchHtml } from './sysarch/render.ts'
import { cpuHtml } from './cpu/render.ts'
import { ramHtml } from './ram/render.ts'
import { ssdHtml } from './ssd/render.ts'
import { nicHtml } from './nic/render.ts'
import { gpuHtml } from './gpu/render.ts'
import { motherboardHtml } from './motherboard/render.ts'
import { displayHtml } from './display/render.ts'
import { psuHtml } from './psu/render.ts'
import { wifiHtml } from './wifi/render.ts'
import { keyboardHtml } from './keyboard/render.ts'
import { npuHtml } from './npu/render.ts'
import { testingHtml } from './testing/render.ts'
import { hardwareHtml } from './hardware/render.ts'
import { privacyPage } from './privacy/content.ts'

const content: Record<string, Record<string, string>> = {
  blog: toolPageHtml(blogPage('en')),
  'blog-fr': toolPageHtml(blogPage('fr')),
  'blog-minishell': toolPageHtml(minishellPage('en')),
  'blog-minishell-fr': toolPageHtml(minishellPage('fr')),
  privacy: toolPageHtml(privacyPage('en')),
  'privacy-fr': toolPageHtml(privacyPage('fr')),
  about: toolPageHtml(about),
  'about-fr': toolPageHtml(aboutFr),
  main: homeHtml(),
  contributions: toolPageHtml(contributions),
  'contributions-fr': toolPageHtml(contributionsFr),
  'contributions-rug': toolPageHtml(rug),
  'contributions-rug-fr': toolPageHtml(rugFr),
  'contributions-zml': toolPageHtml(zml),
  'contributions-zml-fr': toolPageHtml(zmlFr),
  'contributions-kyber': toolPageHtml(kyber),
  'contributions-kyber-fr': toolPageHtml(kyberFr),
  omn: toolPageHtml(omn),
  atfq: toolPageHtml(atfq),
  distroproof: toolPageHtml(distroproof),
  xpac: toolPageHtml(xpac),
  vmanyware: toolPageHtml(vmanyware),
  together: toolPageHtml(together),
  'archi-bench': toolPageHtml(archiBench),
  aegis: toolPageHtml(aegis),
  'ui-ux-bench': toolPageHtml(uiUxBench),
  design: toolPageHtml(design),
  'main-fr': homeHtml('fr'),
  'omn-fr': toolPageHtml(omnFr),
  'atfq-fr': toolPageHtml(atfqFr),
  'distroproof-fr': toolPageHtml(distroproofFr),
  'xpac-fr': toolPageHtml(xpacFr),
  'archi-bench-fr': toolPageHtml(archiBenchFr),
  'aegis-fr': toolPageHtml(aegisFr),
  'ui-ux-bench-fr': toolPageHtml(uiUxBenchFr),
  'vmanyware-fr': toolPageHtml(vmanywareFr),
  'together-fr': toolPageHtml(togetherFr),
  'design-fr': toolPageHtml(designFr),
  library: stackHtml('map', 'en'),
  'library-fr': stackHtml('map', 'fr'),
  'library-history': stackHtml('history', 'en'),
  'library-history-fr': stackHtml('history', 'fr'),
  'library-figures': stackHtml('figures', 'en'),
  'library-figures-fr': stackHtml('figures', 'fr'),
  'library-making-of': makingHtml('en'),
  'library-making-of-fr': makingHtml('fr'),
  'library-security': securityHtml('en'),
  'library-security-fr': securityHtml('fr'),
  'library-systems': systemsHtml('en'),
  'library-systems-fr': systemsHtml('fr'),
  'library-system-design': sysdesignHtml('en'),
  'library-system-design-fr': sysdesignHtml('fr'),
  'library-ux': uxHtml('en'),
  'library-ux-fr': uxHtml('fr'),
  'library-product-owner': productHtml('en'),
  'library-product-owner-fr': productHtml('fr'),
  'library-ai': aiHtml('en'),
  'library-ai-fr': aiHtml('fr'),
  'library-embedded': embeddedHtml('en'),
  'library-embedded-fr': embeddedHtml('fr'),
  'library-infra': infraHtml('en'),
  'library-infra-fr': infraHtml('fr'),
  'library-architecture': architectureHtml('en'),
  'library-architecture-fr': architectureHtml('fr'),
  'library-system-architecture': sysarchHtml('en'),
  'library-system-architecture-fr': sysarchHtml('fr'),
  'library-testing': testingHtml('en'),
  'library-testing-fr': testingHtml('fr'),
  'library-hardware': hardwareHtml('en'),
  'library-hardware-fr': hardwareHtml('fr'),
  'library-hardware-cpu': cpuHtml('en'),
  'library-hardware-cpu-fr': cpuHtml('fr'),
  'library-hardware-ram': ramHtml('en'),
  'library-hardware-ram-fr': ramHtml('fr'),
  'library-hardware-ssd': ssdHtml('en'),
  'library-hardware-ssd-fr': ssdHtml('fr'),
  'library-hardware-nic': nicHtml('en'),
  'library-hardware-nic-fr': nicHtml('fr'),
  'library-hardware-gpu': gpuHtml('en'),
  'library-hardware-gpu-fr': gpuHtml('fr'),
  'library-hardware-motherboard': motherboardHtml('en'),
  'library-hardware-motherboard-fr': motherboardHtml('fr'),
  'library-hardware-display': displayHtml('en'),
  'library-hardware-display-fr': displayHtml('fr'),
  'library-hardware-psu': psuHtml('en'),
  'library-hardware-psu-fr': psuHtml('fr'),
  'library-hardware-wifi': wifiHtml('en'),
  'library-hardware-wifi-fr': wifiHtml('fr'),
  'library-hardware-keyboard': keyboardHtml('en'),
  'library-hardware-keyboard-fr': keyboardHtml('fr'),
  'library-hardware-npu': npuHtml('en'),
  'library-hardware-npu-fr': npuHtml('fr'),
}

for (const name of Object.keys(content)) {
  if (!registry.some((page) => page.name === name)) throw new Error(`src/prerender.ts: ${name} is not in src/pages.ts`)
}
export const pages = registry.map((page) => {
  const parts = content[page.name]
  if (!parts) throw new Error(`src/prerender.ts: no content for ${page.name} (src/pages.ts)`)
  return { file: page.file, parts }
})
