/**
 * Writes `public/me.txt` — the LLM brief the "Ask an AI" prompt links to.
 * Runs under vite-node (`bun run cv:files`), so `@/` and `import.meta.glob`
 * resolve exactly as they do in the app.
 */
import { writeFileSync } from "node:fs";
import { meText } from "../src/lib/meText";

const body = await meText();
writeFileSync(new URL("../public/me.txt", import.meta.url), body);
console.log(`me: wrote public/me.txt (${Math.round(body.length / 1024)} KB)`);
