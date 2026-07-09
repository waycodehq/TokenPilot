import type { ScanResult, ScannedFile, TokenPilotConfig } from "./types"
import { defaultIgnoredDirs, findImportantFiles, walk } from "./scanFiles"
import { detectStack } from "./stack"

export interface ScanOptions {
  projectRoot: string
  ignoredDirs?: string[]
  maxFiles?: number
}

export function scanRepo(options: ScanOptions): ScanResult {
  const ignored = new Set([...(options.ignoredDirs ?? []), ...defaultIgnoredDirs])
  const files: ScannedFile[] = []
  const root = options.projectRoot

  walk(root, root, ignored, files, options.maxFiles ?? 2000)

  return {
    projectRoot: root,
    filesScanned: files.length,
    files,
    detectedStack: detectStack(root, files),
    importantFiles: findImportantFiles(root, files),
  }
}

export function scanFromConfig(config: TokenPilotConfig): ScanResult {
  return scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs })
}
