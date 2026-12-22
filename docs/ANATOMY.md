# Component anatomy pages: playbook

How to add one "Anatomy of a <component>" page to the Library, the way the CPU page was made
(`/library/hardware/cpu/`, commit 4312682). The CPU page is the reference: read `src/cpu/` and
`scripts/figures/cpu/` before anything else.

Order agreed with the owner: **RAM, SSD, NIC, GPU, motherboard**. Each page lives at
`/library/hardware/<id>/` (`ram`, `ssd`, `nic`, `gpu`, `motherboard`).

## What one page is

- A journey: one concrete thing followed through the component at **5 zoom levels** (phases),
  about 20–25 steps, plus about 5 takeaways. CPU: the instruction `add rax, [rbx+8]` from the socket to
  the transistor. Pick an equally concrete thread (RAM: one 64-byte cache-line read from the memory
  controller to the DRAM cell and back; SSD: one 4 KiB write from NVMe command to NAND cell; NIC: one
  packet from the wire to a socket buffer; GPU: one draw call or one kernel launch down to a SIMT lane;
  motherboard: power-on to the first instruction, plus one PCIe transaction).
- One interactive isometric figure per phase (5 figures), drawn with the anatomy skill.
- About 35–45 cards in about 7 families, and a map of 5–7 zones.
- FR and EN, same ids.

## Files of one page (copy the CPU ones)

| Piece | File |
|---|---|
| Families, zones, words | `src/<id>/config.ts` (`<id>Config`, `<id>Words`), `page: 'hardware/<id>'`, `prefix: '<id>'` |
| Data | `src/<id>/data.fr.json`, `src/<id>/data.en.json` (`DocData`: journey + cards) |
| Render | `src/<id>/render.ts` (copy of `src/cpu/render.ts`; keep `componentTrail` and `componentsFoot`) |
| Client | `src/<id>/client.ts` (copy of `src/cpu/client.ts`) |
| Figure manifest | `src/<id>/figures.json` (written by the figure scripts) |
| Figures | `scripts/figures/<id>/<phase>.mjs`, output in `public/library/hardware/<id>/figures/` |
| Placeholders | `library/hardware/<id>/index.html`, `fr/library/hardware/<id>/index.html` (copy the CPU ones) |

## Shared files to wire (one place each, every page touches them: do it in ONE sequential step)

- `src/components/list.ts`: add the entry to `COMPONENTS` (key, url, name, one line). It feeds the
  "Anatomies" line under Hardware in the Library menu, the band at the top of the Hardware page, and the
  "Other components" foot of every anatomy page.
- `src/doc/types.ts`: add `'hardware/<id>'` to `DocConfig.page`.
- `src/doc/render.ts`: add `'hardware/<id>': '<id>'` to `DOC_PAGES`.
- `src/pages.ts`: the `library-hardware-<id>` entry (copy `library-hardware-cpu`, EN and FR), and `'<id>'` in the `view` union.
- `src/prerender.ts`: import `<id>Html`, add `library-hardware-<id>` and `-fr`.
- `src/stack/render.ts`: `View`/`Lens` unions, `keys`, `views` label.
- `src/stack/client.ts`: the `view === '<id>'` branch that imports `../<id>/client.ts`.
- `scripts/figures/journey.mjs`: `PAGES.<id> = "<id>"` and `URLS.<id> = "hardware/<id>"`.
- `scripts/doc-names.py`: `DIRS` and the page list; then run it (`python3 scripts/doc-names.py`) to refresh `src/doc/names.json`.
- `src/doc/doc.test.ts`: the page in the page tests and the guard-test renders.
- `src/glossary/glossary.test.ts`: `'hardware/<id>': <id>Data`.
- `src/hardware/data.{fr,en}.json`: `"anatomy": "hardware/<id>"` on the Hardware cards about that component
  (RAM: `ram`, `memory-controller`, `sram`?, `hbm`?; SSD: `ssd`, `nand-flash`; NIC: the network card; GPU: `gpu`;
  motherboard: `motherboard`, `chipset`, `pcie`). Only where the anatomy page really draws it.
- `src/glossary/acronyms.json`: every new capitalised word goes in `terms` (with `fr`/`en` meaning) or in `skip`.
  `npm test` lists the missing ones. Never write `ACR (Expansion)` in the text: the hover bubble already shows it.

## Running it in parallel (recommended)

1. **Scaffold (1 agent, sequential).** For every component at once: the folders, `config.ts` (families,
   zones, words), a `data.*.json` holding the journey (phases, steps with their card ids, takeaways) and the
   list of card ids with empty cards, render/client, placeholders, and all the shared wiring above.
   `npm test` and `npm run build` must pass. Commit. After this step nobody else edits shared files.
2. **Content (parallel, per component).** Each agent writes only its own files:
   - 2–3 card agents per component, each a slice of the card ids, writing FR+EN arrays to a scratch folder
     (merged by step 3). Brief: below.
   - 5 figure agents per component, one per phase, each writing only `scripts/figures/<id>/<phase>.mjs`.
     Brief: below.
   - 1 agent per component for the English journey if the journey was written in French.
3. **Integrate (1 agent per component, or one for all).** Merge the cards into `data.*.json` in id order,
   add the acronyms, `node scripts/figures/build.mjs <id>`, `npm test`, `npm run build`, then screenshot the
   page at 1360 and 390 wide in FR and EN with Playwright (`scrollWidth` equal to the viewport, card count,
   no "undefined", no JS error) and read the PNGs.
4. Show the owner locally before any commit to main or deploy.

## Card brief (give each card agent this, plus its ids)

Read `src/doc/types.ts` (`Card`), `src/<id>/config.ts`, the journey in `src/<id>/data.fr.json`, and the CPU
cards in `src/cpu/data.fr.json` as the style model.

For each card id given: the card in French AND in English (same ids, links, xref, layers). Fields:
- `id`, `family` as given; `name` short (no acronym expansion in brackets).
- `line`: one sentence for someone who knows nothing about it.
- `what`: 2–3 paragraphs: what it is, **how it works inside** (sub-blocks, sizes, how data flows), why it exists.
- `focus`: its role in the journey's thread, 1–3 sentences.
- `avoid` (optional): limits, costs, what goes wrong.
- `inside`: 4–6 short sub-parts.
- `numbers`: 3–4 `{k, v}` orders of magnitude, marked "≈", true for recent parts (say which generation).
- `links`: 3–6 other card ids of this page. `xref` (optional): `hardware:<id>`, `cpu:<id>` style cross-page ids that exist.
- `layers`: 1–3 among physics materials devices fabrication circuits logic chip-design architecture memory firmware os security.
- `examples`: 3–5 real products. `myth` (optional): « idée reçue » → correction. `further`: 2–3 real references, names only, no invented URLs.
- Style: concrete, neutral voice, « » in French, natural English. If unsure of a number, widen the range or drop it.
- Write `cards-<slice>.fr.json` / `.en.json` (arrays) in the scratch folder, validate with `python3 -m json.tool`,
  and return the list of every UPPERCASE acronym used.

## Figure brief (give each figure agent this, plus its phase)

Read, in order: the anatomy skill (`~/.claude/skills/anatomy/SKILL.md`, then `references/craft.md`,
`references/kit.md` as needed; the kit used is the copy in `scripts/figures/kit/iso-kit.mjs`);
`scripts/figures/journey.mjs` (the shared frame: `await journey({ page: "<id>", phase, fit, azimuth, elevation, width, height })`
and `write({...})`); a finished figure as the API and quality model: `scripts/figures/cpu/package.mjs` and
`scripts/figures/hardware/laptop.mjs` (read to the end: anchors, paths, readouts, `en` words, hooks);
`src/figures/figures.ts` (the runtime); the steps of the phase in `src/<id>/data.fr.json`.

Rules:
- Only create `scripts/figures/<id>/<phase>.mjs`. Touch no other file.
- `write()` needs, for every step of the phase: `paths[stepId]` (3D points the pulse follows),
  `readouts[stepId]` (short, true to the step text), and anchors for every card id the steps name. Wrap each
  part that stands for a card in `card("<id>", …)` so it lights up on its step. Give the `en` words too.
- A real object, 50–90 parts, highly detailed (every screw, pad, capacitor, seam, tick belongs to a part).
  Draw the real thing (a DIMM with its chips and gold fingers, an M.2 SSD with its controller and NAND
  packages…), never labelled boxes. No words in the drawing. Width 760, height 460–600, dark theme.
  Avoid figures that stay dark until a step lights them: the resting state must read on its own.
- Build: `node scripts/figures/<id>/<phase>.mjs --lang fr && node scripts/figures/<id>/<phase>.mjs --lang en`.
  If `src/<id>/figures.json` lost the entry (two agents wrote at once), run the fr build again.
- Look at it: screenshot the page section in a dev server (one shared `npx vite --port 5179`, started by the
  orchestrator), at 1360 and 390 wide, crop details at 3–4×, read every PNG, iterate.
- Run the line-end check of the skill if possible (`scripts/lines.mjs`); the CPU figures skipped it.
- About an hour. A working, verified figure beats an unfinished ambitious one.
- Return: script path, parts count, what each step lights, weak spots.

## Checks before showing the owner

- `npm test` (tsc + node --test) and `npm run build` (SEO audit: 0 errors).
- Every page, FR and EN, 1360 and 390 wide: no horizontal scroll, no "undefined", no JS error, all figures load.
- Facts: list the numbers the agents were least sure of, for the owner to double-check.
