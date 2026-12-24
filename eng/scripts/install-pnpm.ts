import { execFileSync } from "node:child_process"
import manifest from "../../package.json" with { type: "json" }

const npm = process.env.npm_execpath
if (!npm) {
  throw new Error("Run this script with npm run install-pnpm.")
}

// Use the workspace pin without the optional Corepack integrity suffix, which npm does not accept.
const [pnpm] = manifest.packageManager.split("+", 1)

// Use npm's JS entry point so this also works on Windows without a shell.
execFileSync(process.execPath, [npm, "install", "--global", pnpm], { stdio: "inherit" })
