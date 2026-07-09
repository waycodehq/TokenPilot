import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import type { EvidenceItem, ScanResult } from "./types"

const pathBoosts = [
  "package.json",
  "app/api",
  "pages/api",
  "src/routes",
  "src/server",
  "src/index",
  "middleware",
  "mcp",
  "cli",
  "api",
  "web",
  "core",
  "memory",
  "provider",
  "prepare",
  "scan",
  "task",
  "tool",
  "auth",
  "db",
  "schema",
]

export function selectRelevantFiles(task: string, scan: ScanResult, maxFiles = 8): EvidenceItem[] {
  const taskTerms = task
    .toLowerCase()
    .split(/\W+/)
    .filter((term) => term.length > 2)

  const scored = scan.files.map((file) => {
    const path = file.path.toLowerCase()
    const matchedTerms = taskTerms.filter((term) => path.includes(term))
    const pathBoost = pathBoosts.filter((term) => path.includes(term)).length
    const sourceBoost = path.includes("/src/") || path.startsWith("src/") || path.startsWith("app/") ? 0.12 : 0
    const packageBoost = path.endsWith("package.json") ? 0.2 : 0
    const entrypointBoost = path.endsWith("/src/server.ts") || path.endsWith("/src/index.ts") ? 0.14 : 0
    const configPenalty = path.includes("tsconfig") && !taskTerms.includes("typescript") ? 0.18 : 0
    const confidence = Math.min(
      0.98,
      0.18 + matchedTerms.length * 0.22 + pathBoost * 0.08 + sourceBoost + packageBoost + entrypointBoost - configPenalty,
    )

    return {
      filePath: file.path,
      reason: matchedTerms.length > 0 ? "File path matches task wording" : "Likely useful project file",
      matchedTerms: [...new Set([...matchedTerms, ...pathBoosts.filter((term) => path.includes(term))])],
      snippet: readSnippet(scan.projectRoot, file.path),
      confidence,
    }
  })

  return scored
    .filter((item) => item.confidence >= 0.28)
    .sort((a, b) => b.confidence - a.confidence || a.filePath.localeCompare(b.filePath))
    .slice(0, maxFiles)
}

function readSnippet(root: string, filePath: string): string | undefined {
  const fullPath = join(root, filePath)
  if (!existsSync(fullPath)) return undefined

  try {
    return readFileSync(fullPath, "utf8").split("\n").slice(0, 8).join("\n")
  } catch {
    return undefined
  }
}
