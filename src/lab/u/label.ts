// Universe 7, Label: each released tool is a packaged product with a facts panel.
import './label.css'
import { esc, page, lab, switcher } from './common.ts'

type Row = [string, string, boolean?] // label, value, emphasised
type Box = { id: string; name: string; spot: string; line: string; net: string; rows: Row[]; tested: Row[]; limit: string; cmd: string }

const boxes: Box[] = [
  {
    id: 'atfq', name: 'ATFQ', spot: '#d6001c', line: 'Answers questions about this Linux machine.', net: 'One static binary',
    rows: [['Reads', '/proc, /sys and /etc, directly'], ['Writes', '0 files', true], ['Changes', 'Nothing'], ['For AI agents', 'Five read-only tools over MCP'], ['Needs', 'Linux. No particular libc: Alpine included']],
    tested: [['Memory summary', 'Matches /proc/meminfo byte for byte, in every guest'], ['Files written', 'None, checked by Omniscient from the kernel']],
    limit: 'Describes this machine, not Linux in general.', cmd: 'atfq free --why',
  },
  {
    id: 'omn', name: 'Omniscient', spot: '#0057b8', line: 'Linux observability, straight from the kernel.', net: '9 families of measures',
    rows: [['Sources', 'perf_event_open, eBPF, procfs, sysfs, netlink'], ['Underneath', 'No perf, bpftrace or bcc'], ['With each number', 'How it was obtained, what was lost, how far to trust it', true], ['Needs', 'Capabilities for eBPF sources. glibc 2.17+ or musl']],
    tested: [['Targets', '33: 17 distro images, 5 variants, 3 arm64, 8 containers'], ['Kernels', 'Linux 4.15 to 7.2'], ['Defects found and fixed', '27', true]],
    limit: 'GPU attribution depends on the engine and the driver.', cmd: 'omn top -- ./your-program',
  },
  {
    id: 'distroproof', name: 'distroproof', spot: '#00875a', line: 'Check that your program holds on every distro.', net: 'One probe, a matrix of real VMs',
    rows: [['Boots', 'Each target on its own kernel'], ['Probe', 'envprobe, read-only'], ['Refused values', 'Reported with their reason', true], ['Host needs', 'QEMU, qemu-img, curl. KVM to be fast, OVMF for UEFI images']],
    tested: [['Releases', 'Signed, x86_64 and aarch64'], ['Example verdict', 'Ubuntu 18.04 against 22.04: 65 differences, cause named']],
    limit: 'Without /dev/kvm it falls back to TCG, which is slow.', cmd: 'distroproof up',
  },
  {
    id: 'xpac', name: 'xpac', spot: '#c75f00', line: 'Package inventory, provenance and conservative plans.', net: '7 package providers read',
    rows: [['Reads', 'APT, Pacman, RPM/DNF, Flatpak, Homebrew, apk, Portage'], ['Inventory, provenance, audit', 'Read-only'], ['Changes', 'Only after a preview and a yes', true], ['Privileges', 'Only with an explicit --sudo'], ['Never deletes', 'Configuration, home data, unmanaged paths']],
    tested: [['Installed on', '16 distro images, root and lockdown included'], ['Builds', 'GNU and musl']],
    limit: 'An exported inventory lists versions; it is not a lockfile.', cmd: 'xpac list --provider apt --json',
  },
]

const facts = (b: Box) => `
  <section class="facts" aria-labelledby="${b.id}-n ${b.id}-f">
    <h3 id="${b.id}-f">Tool Facts</h3>
    <p class="serving">${b.net}</p>
    <div class="thick" aria-hidden="true"></div>
    <dl>${b.rows.map(([k, v, em]) => `<div${em ? ' class="em"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="mid" aria-hidden="true"></div>
    <p class="sub">Tested</p>
    <dl>${b.tested.map(([k, v, em]) => `<div${em ? ' class="em"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="mid" aria-hidden="true"></div>
    <p class="limit"><strong>Limit.</strong> ${b.limit}</p>
    <p class="lic">MIT / Apache-2.0. Source on GitHub.</p>
  </section>`

const box = (b: Box) => `
  <article class="box" style="--spot:${b.spot}" aria-labelledby="${b.id}-n">
    <div class="front">
      <p class="brandline">devutils</p>
      <h2 id="${b.id}-n">${b.name}</h2>
      <p class="tag">${b.line}</p>
      <p class="use"><span>Directions</span><code>${esc(b.cmd)}</code></p>
      <a class="buy" href="${page(b.id)}">Open the ${b.name} page</a>
    </div>
    ${facts(b)}
  </article>`

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="mark" href="/lab/u/label/">devutils</a>
  <nav aria-label="Main"><a href="/tools/">Tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>
<main id="main">
  <section class="hero">
    <h1>Read the label before you install.</h1>
    <p>Four Linux tools, each with what it reads, what it writes, what it needs and where it was tested. The limits are on the label too.</p>
  </section>
  <section class="shelf" aria-label="Released tools">${boxes.map(box).join('')}</section>

  <section class="lower" aria-labelledby="lower-t">
    <h2 id="lower-t">Lower shelf: samples</h2>
    <p>Four tools still in the lab. No label yet, because the measurements are not finished. Each page says what is known and what is left to prove.</p>
    <ul>${lab.map((t) => `<li><a href="${page(t.id)}"><span class="stamp">Sample</span><strong>${t.name}</strong><span class="ln">${t.line}</span><em>${t.status}</em></a></li>`).join('')}</ul>
  </section>

  <section class="inspect" aria-labelledby="inspect-t">
    <h2 id="inspect-t">Who checks the labels</h2>
    <p>The tools check each other. distroproof ran Omniscient on 33 targets before its release; Omniscient watched ATFQ, xpac and envprobe from the kernel and saw no file written. Each crossing is a test that can fail.</p>
    <a href="/together/">Read the inspection report</a>
  </section>
</main>
<footer class="foot"><span>devutils</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`
switcher('label')
