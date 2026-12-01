/**
 * Static hosts (Vercel/Netlify) look for index.html at /. TanStack Start SPA
 * emits _shell.html; mirror it so `/` works even before SPA rewrites run.
 */
import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const out = join(process.cwd(), "dist", "client");
const shell = join(out, "_shell.html");
const index = join(out, "index.html");

if (!existsSync(shell)) {
  console.error("postbuild-static: missing", shell);
  process.exit(1);
}
copyFileSync(shell, index);
console.log("postbuild-static: dist/client/index.html");