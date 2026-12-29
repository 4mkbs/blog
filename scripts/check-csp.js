// vercel.json allows the script in index.html by its hash. After a change to that
// script the old hash would block it on the live site, so `pnpm lint` checks it.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const [, script] = readFileSync("index.html", "utf8").match(/<script>(.*?)<\/script>/s);
const hash = `'sha256-${createHash("sha256").update(script).digest("base64")}'`;

if (!readFileSync("vercel.json", "utf8").includes(hash)) {
  throw new Error(`The script in index.html has changed. Put ${hash} in script-src in vercel.json`);
}
