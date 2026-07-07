export type TokenPilotMode = "safe" | "balanced" | "aggressive"

export interface TokenPilotConfig {
  mode: TokenPilotMode
  projectRoot: string
  ignoredDirs: string[]
  maxSelectedFiles: number
  maxBriefTokens: number
  memory: {
    provider: "local-json" | "sqlite" | "vibeforge"
    enabled: boolean
    writeAfterTask: boolean
  }
  localModel: {
    enabled: boolean
    provider: "ollama" | "none"
    model?: string
    baseUrl?: string
  }
  remoteModel: {
    enabled: boolean
    provider: "fireworks" | "openai-compatible" | "none"
    model?: string
    baseUrl?: string
    apiKeyEnv?: string
  }
  privacy: {
    allowRemoteRepoContext: boolean
    allowTelemetry: boolean
  }
}

export interface TaskInput {
  id?: string
  text: string
  type?: "project_question" | "feature_plan" | "debug" | "refactor" | "explain" | "unknown"
  projectRoot?: string
}

export interface TaskClassification {
  taskType: "project_question" | "feature_plan" | "debug" | "refactor" | "explain" | "unknown"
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

export interface RouteDecision {
  route: Array<
    | "memory_lookup"
    | "local_scan"
    | "rule_answer"
    | "local_model_plan"
    | "context_compression"
    | "remote_escalation"
    | "agent_brief"
  >
  shouldCallLocalModel: boolean
  shouldCallRemoteModel: boolean
  reason: string
}

export interface PreparedBrief {
  task: string
  classification: TaskClassification
  summary: string
  detectedStack: string[]
  relevantFiles: EvidenceItem[]
  implementationPlan: string[]
  constraints: string[]
  risks: string[]
  suggestedNextPrompt: string
  estimatedTokens: {
    rawContextTokens: number
    compressedBriefTokens: number
    estimatedSavedTokens: number
    estimatedSavingPercent: number
  }
}

export interface RunReport {
  runId: string
  createdAt: string
  task: string
  route: string[]
  filesScanned: number
  filesSelected: number
  remoteCalls: number
  localModelCalls: number
  paidTokensEstimated: number
  paidTokensActual?: number
  paidTokensAvoidedEstimated: number
  savingPercentEstimated: number
  memoryWritten: boolean
  output: unknown
}

export type MemoryType =
  | "project_fact"
  | "task_summary"
  | "decision"
  | "file_map"
  | "implementation_note"

export interface MemoryItem {
  id: string
  type: MemoryType
  title: string
  summary: string
  evidencePaths: string[]
  tags: string[]
  confidence: number
  createdAt: string
  updatedAt: string
}

export interface TokenSavings {
  rawContextTokens: number
  compressedBriefTokens: number
  estimatedSavedTokens: number
  estimatedSavingPercent: number
}
