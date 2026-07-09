import type { EvidenceItem, TaskClassification, BenchmarkTaskType } from "./task"
import type { TokenPilotMode } from "./config"

export interface RouteDecision {
  route: Array<"memory_lookup" | "local_scan" | "rule_answer" | "local_model_plan" | "context_compression" | "remote_escalation" | "agent_brief">
  shouldCallLocalModel: boolean
  shouldCallRemoteModel: boolean
  reason: string
}

export interface PreparedBrief {
  task: string
  classification: TaskClassification
  summary: string
  detectedStack: string[]
  targetAreas: string[]
  relevantFiles: EvidenceItem[]
  implementationPlan: string[]
  constraints: string[]
  risks: string[]
  suggestedNextPrompt: string
  estimatedTokens: TokenSavings
}

export interface RouteStepDetail {
  step: string
  provider?: string
  model?: string
  tokensUsed?: number
  durationMs?: number
}

export interface BenchmarkTask {
  id: string
  type: BenchmarkTaskType
  task: string
  expectedRoute: string
}

export interface BenchmarkResult {
  taskId: string
  task: string
  type: BenchmarkTaskType
  route: string[]
  routeReason: string
  rawContextTokens: number
  compressedBriefTokens: number
  savedTokens: number
  savingPercent: number
  localModelCalls: number
  remoteCalls: number
  paidTokens: number
  durationMs: number
}

export interface RunReport {
  runId: string
  createdAt: string
  task: string
  route: string[]
  routeReason: string
  routeSteps: RouteStepDetail[]
  filesScanned: number
  filesSelected: number
  remoteCalls: number
  localModelCalls: number
  paidTokensEstimated: number
  paidTokensActual?: number
  paidTokensAvoidedEstimated: number
  savingPercentEstimated: number
  memoryWritten: boolean
  mode: TokenPilotMode
  output: unknown
}

export interface TokenSavings {
  rawContextTokens: number
  compressedBriefTokens: number
  estimatedSavedTokens: number
  estimatedSavingPercent: number
}
