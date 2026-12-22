import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join, resolve } from "path"
import { runValidation } from "./run-validation"

const repoRoot = resolve(__dirname, "../../..")
let specRoot: string
let outputFile: string

beforeEach(() => {
  specRoot = mkdtempSync(join(tmpdir(), "staging-lint-"))
  outputFile = join(specRoot, "artifacts", "linter-findings.txt")
})

afterEach(() => {
  rmSync(specRoot, { recursive: true, force: true })
})

function copySpec(rp: string, name: string) {
  const dir = join(specRoot, "specification", rp, "resource-manager", "stable")
  mkdirSync(dir, { recursive: true })
  copyFileSync(join(__dirname, "fixtures", "bad-lro-post.json"), join(dir, `${name}.json`))
}

test("runs the local validator on the selected specs", async () => {
  copySpec("network", "first")
  copySpec("network", "second")

  const result = await runValidation(["PostResponseCodes"], {
    repoRoot,
    specRoot,
    outputFile,
    maxFiles: 1,
    allowedRps: ["network"],
  })

  expect(result).toMatchObject({ specs: 1, commandFailures: 0 })
  expect(readFileSync(outputFile, "utf8")).toMatch(/PostResponseCodes \| specification\/network\/.*\/(first|second)\.json/)
}, 120000)
