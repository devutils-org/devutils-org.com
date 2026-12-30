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
import { storyHtml } from './story/render.ts'
import { roadmapHtml } from './roadmap/render.ts'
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
import { audioHtml } from './audio/render.ts'
import { mouseHtml } from './mouse/render.ts'
import { hddHtml } from './hdd/render.ts'
import { coolingHtml } from './cooling/render.ts'
import { tpmHtml } from './tpm/render.ts'
import { cameraHtml } from './camera/render.ts'
import { usbHtml } from './usb/render.ts'
import { batteryHtml } from './battery/render.ts'
import { touchHtml } from './touch/render.ts'
import { gpsHtml } from './gps/render.ts'
import { baremetalHtml } from './baremetal/render.ts'
import { unoHtml } from './uno/render.ts'
import { nucleoHtml } from './nucleo/render.ts'
import { basysHtml } from './basys/render.ts'
import { testingHtml } from './testing/render.ts'
import { performanceHtml } from './performance/render.ts'
import { mathematicsHtml } from './mathematics/render.ts'
import { theoryHtml } from './theory/render.ts'
import { algorithmsHtml } from './algorithms/render.ts'
import { researchHtml } from './research/render.ts'
import { formalHtml } from './formal/render.ts'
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
  'library-story': storyHtml('en'),
  'library-story-fr': storyHtml('fr'),
  'library-roadmap': roadmapHtml('en'),
  'library-roadmap-fr': roadmapHtml('fr'),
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
  'library-performance': performanceHtml('en'),
  'library-performance-fr': performanceHtml('fr'),
  'library-mathematics': mathematicsHtml('en'),
  'library-mathematics-fr': mathematicsHtml('fr'),
  'library-theoretical-cs': theoryHtml('en'),
  'library-theoretical-cs-fr': theoryHtml('fr'),
  'library-algorithms': algorithmsHtml('en'),
  'library-algorithms-fr': algorithmsHtml('fr'),
  'library-research-methodology': researchHtml('en'),
  'library-research-methodology-fr': researchHtml('fr'),
  'library-formal-methods': formalHtml('en'),
  'library-formal-methods-fr': formalHtml('fr'),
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
  'library-hardware-audio': audioHtml('en'),
  'library-hardware-audio-fr': audioHtml('fr'),
  'library-hardware-mouse': mouseHtml('en'),
  'library-hardware-mouse-fr': mouseHtml('fr'),
  'library-hardware-hdd': hddHtml('en'),
  'library-hardware-hdd-fr': hddHtml('fr'),
  'library-hardware-cooling': coolingHtml('en'),
  'library-hardware-cooling-fr': coolingHtml('fr'),
  'library-hardware-tpm': tpmHtml('en'),
  'library-hardware-tpm-fr': tpmHtml('fr'),
  'library-hardware-camera': cameraHtml('en'),
  'library-hardware-camera-fr': cameraHtml('fr'),
  'library-hardware-usb': usbHtml('en'),
  'library-hardware-usb-fr': usbHtml('fr'),
  'library-hardware-battery': batteryHtml('en'),
  'library-hardware-battery-fr': batteryHtml('fr'),
  'library-hardware-touch': touchHtml('en'),
  'library-hardware-touch-fr': touchHtml('fr'),
  'library-hardware-gps': gpsHtml('en'),
  'library-hardware-gps-fr': gpsHtml('fr'),
  'library-bare-metal': baremetalHtml('en'),
  'library-bare-metal-fr': baremetalHtml('fr'),
  'library-boards-arduino-uno': unoHtml('en'),
  'library-boards-arduino-uno-fr': unoHtml('fr'),
  'library-boards-nucleo-f401re': nucleoHtml('en'),
  'library-boards-nucleo-f401re-fr': nucleoHtml('fr'),
  'library-boards-basys-3': basysHtml('en'),
  'library-boards-basys-3-fr': basysHtml('fr'),
}

for (const name of Object.keys(content)) {
  if (!registry.some((page) => page.name === name)) throw new Error(`src/prerender.ts: ${name} is not in src/pages.ts`)
}
export const pages = registry.map((page) => {
  const parts = content[page.name]
  if (!parts) throw new Error(`src/prerender.ts: no content for ${page.name} (src/pages.ts)`)
  return { file: page.file, parts }
})
