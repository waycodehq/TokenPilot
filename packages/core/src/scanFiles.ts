import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { extname, join, relative } from "node:path"
import type { EvidenceItem, ScannedFile } from "./types"

export const defaultIgnoredDirs = ["node_modules", ".git", ".next", "dist", "build", "coverage", ".turbo", ".vercel", ".cache"]
export const importantPatterns = ["package.json", ".env.example", "prisma/schema.prisma", "drizzle.config.ts", "src/lib/db.ts", "lib/db.ts", "models/User.ts", "middleware.ts"]

export function walk(root: string, currentDir: string, ignored: Set<string>, files: ScannedFile[], maxFiles: number) {
  if (files.length >= maxFiles) return
  for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
    if (files.length >= maxFiles) return
    if (entry.name.startsWith(".") && ignored.has(entry.name)) continue
    const fullPath = join(currentDir, entry.name)
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) walk(root, fullPath, ignored, files, maxFiles)
      continue
    }
    if (!entry.isFile()) continue
    const stats = statSync(fullPath)
    files.push({ path: normalizePath(relative(root, fullPath)), size: stats.size, extension: extname(entry.name).replace(".", "") })
  }
}

export function findImportantFiles(root: string, files: ScannedFile[]): EvidenceItem[] {
  return files.filter(isImportant).slice(0, 20).map((file) => ({
    filePath: file.path,
    reason: "Important project file detected during local scan",
    matchedTerms: matchedPathTerms(file.path),
    snippet: readSnippet(root, file.path),
    confidence: 0.75,
  }))
}

export function readPackageJson(root: string, filePath = "package.json"): any | undefined {
  const packagePath = join(root, filePath)
  if (!existsSync(packagePath)) return undefined
  try {
    return JSON.parse(readFileSync(packagePath, "utf8"))
  } catch {
    return undefined
  }
}

function isImportant(file: ScannedFile) {
  return importantPatterns.includes(file.path) || file.path.startsWith("app/api/") || file.path.startsWith("pages/api/") || file.path.startsWith("src/routes/")
}

function readSnippet(root: string, filePath: string): string | undefined {
  const fullPath = join(root, filePath)
  if (!existsSync(fullPath)) return undefined
  try {
    return readFileSync(fullPath, "utf8").split("\n").slice(0, 6).join("\n")
  } catch {
    return undefined
  }
}

function matchedPathTerms(path: string): string[] {
  return path.split(/[/.]/).filter(Boolean).filter((part) => part.length > 2)
}

function normalizePath(path: string): string {
  return path.split("\\").join("/")
}
