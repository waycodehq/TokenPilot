export type BenchmarkTaskType = "project_question" | "feature_plan" | "debug" | "refactor" | "explain" | "unknown"

export interface TaskInput {
  id?: string
  text: string
  type?: BenchmarkTaskType
  projectRoot?: string
}

export interface TaskClassification {
  taskType: BenchmarkTaskType
  difficulty: "easy" | "medium" | "hard"
  confidence: number
  reasons: string[]
  likelyNeedsRemote: boolean
}

export interface EvidenceItem {
  filePath: string
  reason: string
  matchedTerms: string[]
  snippet?: string
  confidence: number
}

export interface ScannedFile {
  path: string
  size: number
  extension: string
}

export interface ScanResult {
  projectRoot: string
  filesScanned: number
  files: ScannedFile[]
  detectedStack: string[]
  importantFiles: EvidenceItem[]
}
