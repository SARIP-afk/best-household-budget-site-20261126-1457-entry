// Hearth Ledger — hand-in program (Node 22, standard library only).
//
// The site itself lives in app/: plain static files that any static server
// can host, with app/index.html as the front door. The screenshots in
// screenshots/ are real renders of that site, taken in headless Chromium.
// This program's only job is to gather those two folders and write the
// dossier the judge reads, into the directory the grader hands it.
//
// The grader sets MAKEFUN_OUTPUT_DIR; running it by hand, pass the same
// variable to point at a scratch folder instead:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The dossier is produced by the make.fun library vendored under vendor/.
// Leave that file alone: the scorer checks the dossier is byte for byte
// what its own copy of the library writes, so any edit there would fail.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Folder this file sits in, and the folder the grader wants the hand-in in.
const root = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy the site, then the screenshots beside it.
mkdirSync(outputDir, { recursive: true });
cpSync(join(root, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

// The caps below mirror the scorer's own gate: at most 4 screenshots of
// 256 KiB each, app/ under 993 files and 16 MiB. Only text_max_bytes
// changes the dossier's bytes; the rest refuse an entry the scorer
// would refuse, so a local run that writes a dossier is one the
// server accepts on those counts.
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
