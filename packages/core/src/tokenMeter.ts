import type { EvidenceItem, ScanResult, TokenSavings } from "./types"

export function estimateTokensForText(text: string): number {
  return Math.ceil(text.length / 4)
}

export function estimateSavings(scan: ScanResult, selectedFiles: EvidenceItem[], briefText: string): TokenSavings {
  const selectedPaths = new Set(selectedFiles.map((file) => file.filePath))
  const rawContextTokens = scan.files
    .filter((file) => selectedPaths.has(file.path))
    .reduce((total, file) => total + Math.ceil(file.size / 4), 0)
  const compressedBriefTokens = estimateTokensForText(briefText)
  const estimatedSavedTokens = Math.max(0, rawContextTokens - compressedBriefTokens)
  const estimatedSavingPercent =
    rawContextTokens === 0 ? 0 : Math.round((estimatedSavedTokens / rawContextTokens) * 100)

  return {
    rawContextTokens,
    compressedBriefTokens,
    estimatedSavedTokens,
    estimatedSavingPercent,
  }
}
