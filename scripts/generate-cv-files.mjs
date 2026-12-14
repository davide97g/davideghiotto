#!/usr/bin/env node
/**
 * Writes the machine-readable copies of the CV from `src/data/cv.ts`:
 * `public/cv.md`, `public/cv.it.md`, `public/cv.json` and `public/llms.txt`.
 *
 * Agents and ATS parsers read these instead of the HTML, so they must never
 * drift from the page — they are generated, never hand-edited. Runs as part of
 * `npm run build`; `src/data/cv.test.ts` fails if the committed files are stale.
 */

import { writeFileSync } from "node:fs";
import { cvJsonResume, cvMarkdown, llmsTxt } from "../src/data/cv.ts";

const out = (name, body) => writeFileSync(new URL(`../public/${name}`, import.meta.url), body);

out("cv.md", cvMarkdown("en"));
out("cv.it.md", cvMarkdown("it"));
out("cv.json", `${JSON.stringify(cvJsonResume(), null, 2)}\n`);
out("llms.txt", llmsTxt());

console.log("cv: wrote public/cv.md, cv.it.md, cv.json, llms.txt");
