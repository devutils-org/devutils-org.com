// Builds the journey figures of the Library pages, in French and English.
// Run from the repository root: node scripts/figures/build.mjs [page …]
// Every scripts/figures/<page>/<file>.mjs is one figure (one phase of that page's journey).
import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const wanted = process.argv.slice(2);
const pages = readdirSync(HERE).filter((d) => d !== "kit" && statSync(join(HERE, d)).isDirectory() && (!wanted.length || wanted.includes(d)));
for (const page of pages) {
  for (const file of readdirSync(join(HERE, page)).filter((f) => f.endsWith(".mjs")).sort()) {
    for (const lang of ["fr", "en"]) execFileSync(process.execPath, [join(HERE, page, file), "--lang", lang], { stdio: "inherit" });
  }
}
