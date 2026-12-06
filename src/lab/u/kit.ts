// Universe 10, Kit: pick your questions and machine, get the tools and the
// exact install commands, taken from each tool's page.
import './kit.css'
import { esc, page, switcher } from './common.ts'

type Need = { id: string; tool: string; name: string; ask: string; why: string; lab?: boolean }
const needs: Need[] = [
  { id: 'number', tool: 'atfq', name: 'ATFQ', ask: 'What a number on my machine means', why: 'Answers with your machine’s own numbers, then the pitfalls. Only reads.' },
  { id: 'slow', tool: 'omn', name: 'Omniscient', ask: 'Why a program is slow', why: 'Follows a program across CPU, GPU, memory, network and disk, with how each number was obtained.' },
  { id: 'distro', tool: 'distroproof', name: 'distroproof', ask: 'Whether my program runs on other distros', why: 'Boots each target on its own kernel and names the difference behind a failure.' },
  { id: 'pkg', tool: 'xpac', name: 'xpac', ask: 'What is installed, and why', why: 'Inventory and provenance across 7 package providers. Changes only after a plan you read.' },
  { id: 'lag', tool: 'aegis', name: 'Aegis', ask: 'Why the desktop lags while the machine is busy', why: 'An experimental scheduler, still in the lab. No release to install yet.', lab: true },
]

const atfq = (arch: string) => `# ATFQ: prebuilt, signed
curl -fLO https://github.com/devutils-org/atfq/releases/latest/download/atfq-${arch}-linux.tar.gz
gh attestation verify atfq-${arch}-linux.tar.gz --repo devutils-org/atfq
tar xzf atfq-${arch}-linux.tar.gz
mkdir -p ~/.local/bin
install -m 755 atfq-${arch}-linux/atfq ~/.local/bin/
atfq free --why`

const distroproof = (arch: string) => arch === 'x86_64' ? `# distroproof: static x86_64 binaries, signed
v=v0.1.0 t=x86_64-unknown-linux-musl
curl -fLO https://github.com/devutils-org/distroproof/releases/download/$v/distroproof-$v-$t.tar.gz
gh attestation verify distroproof-$v-$t.tar.gz --repo devutils-org/distroproof
tar xzf distroproof-$v-$t.tar.gz && export PATH="$PWD/distroproof-$v-$t:$PATH"
distroproof run --target rocky-8 -- envprobe --json > rocky8.json` : `# distroproof: signed aarch64 releases are on
# https://github.com/devutils-org/distroproof/releases`

const xpac = (arch: string) => arch === 'x86_64' ? `# xpac: static x86_64 binary, signed
v=v0.1.0 t=x86_64-unknown-linux-musl
curl -fLO https://github.com/devutils-org/xpac/releases/download/$v/xpac-$v-$t.tar.gz
gh attestation verify xpac-$v-$t.tar.gz --repo devutils-org/xpac
tar xzf xpac-$v-$t.tar.gz && mkdir -p ~/.local/bin && install -m 755 xpac-$v-$t/xpac ~/.local/bin/
xpac list --provider apt --json` : `# xpac: see the releases for your architecture
# https://github.com/devutils-org/xpac/releases`

const omn = () => `# Omniscient: pick the archive for your C library (glibc 2.17+ or musl)
# https://github.com/devutils-org/omniscient/blob/main/docs/install.md
omn list            # what this machine can measure, and why not
omn top -- ./your-program`

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="/lab/u/kit/">devutils</a><nav aria-label="Main"><a href="/tools/">Tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>
<main id="main">
  <section class="hero">
    <h1>Tell it what you want to know. Get your kit.</h1>
    <p>Pick your questions and your machine. The page puts together the tools that answer and the exact commands to install them, copied from each tool’s page.</p>
  </section>
  <div class="builder">
    <form class="form" id="form">
      <fieldset>
        <legend><span class="step">1</span>What do you want to know?</legend>
        <div class="needs">${needs.map((n) => `
          <label class="need"><input type="checkbox" name="need" value="${n.id}"${n.id === 'number' || n.id === 'slow' ? ' checked' : ''} />
            <span class="need-ask">${n.ask}</span><span class="need-tool">${n.name}${n.lab ? ', in the lab' : ''}</span></label>`).join('')}</div>
      </fieldset>
      <fieldset>
        <legend><span class="step">2</span>Which processor?</legend>
        <div class="seg">
          <label><input type="radio" name="arch" value="x86_64" checked /><span>x86-64</span></label>
          <label><input type="radio" name="arch" value="aarch64" /><span>ARM 64-bit</span></label>
        </div>
      </fieldset>
      <fieldset>
        <legend><span class="step">3</span>Who asks the questions?</legend>
        <div class="seg">
          <label><input type="radio" name="who" value="me" checked /><span>Me, in a terminal</span></label>
          <label><input type="radio" name="who" value="agent" /><span>Me and an AI agent</span></label>
        </div>
      </fieldset>
    </form>
    <section class="out" aria-labelledby="out-t">
      <div class="out-head"><h2 id="out-t">Your kit</h2><p id="summary" aria-live="polite"></p></div>
      <ul class="picked" id="picked"></ul>
      <div class="script">
        <div class="script-head"><span>install.sh</span><button type="button" id="copy">Copy all</button></div>
        <pre id="script" tabindex="0" aria-label="Install commands"></pre>
      </div>
      <p class="fine">Linux only. Each archive is signed: <code>gh attestation verify</code> checks it before you unpack it.</p>
    </section>
  </div>
</main>
<footer class="foot"><span>devutils, open-source tools for Linux. MIT / Apache-2.0.</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

const form = document.getElementById('form') as HTMLFormElement
const render = () => {
  const fd = new FormData(form)
  const chosen = needs.filter((n) => fd.getAll('need').includes(n.id))
  const arch = String(fd.get('arch')), agent = fd.get('who') === 'agent'
  const installable = chosen.filter((n) => !n.lab)
  document.getElementById('summary')!.textContent = chosen.length ? `${installable.length} tool${installable.length === 1 ? '' : 's'} to install${chosen.length > installable.length ? ', 1 to follow' : ''}` : 'Pick at least one question.'
  document.getElementById('picked')!.innerHTML = chosen.map((n) => `<li class="${n.lab ? 'is-lab' : ''}"><a href="${page(n.tool)}"><strong>${n.name}</strong><span>${n.why}</span></a></li>`).join('')
  const parts = installable.map((n) => n.tool === 'atfq' ? atfq(arch) : n.tool === 'omn' ? omn() : n.tool === 'distroproof' ? distroproof(arch) : xpac(arch))
  if (agent && chosen.some((n) => n.tool === 'atfq')) parts.push(`# Let your agent ask ATFQ: five read-only tools over MCP\nclaude mcp add atfq -- atfq mcp`)
  if (agent && chosen.some((n) => n.tool === 'omn')) parts.push(`# Omniscient also serves read-only tools over MCP: see its documentation`)
  if (chosen.some((n) => n.lab)) parts.push(`# Aegis is still an experiment, with nothing to install yet:\n# its page on this site is ${page('aegis')}`)
  const text = parts.join('\n\n') || '# Pick a question on the left.'
  document.getElementById('script')!.innerHTML = esc(text).replace(/^(#.*)$/gm, '<span class="cm">$1</span>')
}
form.addEventListener('change', render)
render()
document.getElementById('copy')!.addEventListener('click', async (e) => {
  const b = e.currentTarget as HTMLButtonElement
  try { await navigator.clipboard.writeText(document.getElementById('script')!.textContent ?? ''); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy all'), 1400) } catch { /* no clipboard */ }
})
switcher('kit')
