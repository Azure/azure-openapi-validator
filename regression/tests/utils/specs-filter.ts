import { existsSync, readdirSync } from "fs"
import * as path from "path"
import * as _ from "lodash"

const specificationFolder = path.join(__dirname, "../../azure-rest-api-specs/specification")
const specPaths: string[] = existsSync(specificationFolder)
  ? readdirSync(specificationFolder, { recursive: true, encoding: "utf8" })
      .filter((relativePath) => path.basename(relativePath) === "readme.md")
      .map((relativePath) => path.join(specificationFolder, relativePath))
  : []
const selectedRps = ["network", "compute", "monitor", "sql", "hdinsight", "resource", "storage"]
export const allSpecs = specPaths
  .filter((p: string) => p.includes("resource-manager") && selectedRps.some((rp: string) => p.includes(`specification/${rp}`)))
  .map((f) => f.substring(process.cwd().length + 1))
