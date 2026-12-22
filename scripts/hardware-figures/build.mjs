// Builds the six figures of the hardware journey, in French and English.
// Run from the repository root: node scripts/hardware-figures/build.mjs
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
for (const phase of ["laptop", "local", "internet", "datacenter", "server", "back"]) {
  for (const lang of ["fr", "en"]) {
    execFileSync(process.execPath, [join(HERE, `${phase}.mjs`), "--lang", lang], { stdio: "inherit" });
  }
}
