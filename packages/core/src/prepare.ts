import { classifyTask } from "./classifier"
import { selectRelevantFiles } from "./evidence"
import { buildPlan, buildSuggestedPrompt, buildSummary, inferTargetAreas } from "./plan"
import { decideRoute } from "./router"
import { scanRepo } from "./scanner"
import { estimateSavings } from "./tokenMeter"
import type { PreparedBrief, ScanResult, TaskInput, TokenPilotConfig } from "./types"

export interface PrepareOptions {
  task: TaskInput | string
  config?: TokenPilotConfig
  projectRoot?: string
  scan?: ScanResult
  memoryHits?: number
  memoryConfidence?: number
  evidenceConfidence?: number
}

export function prepareTask(options: PrepareOptions): PreparedBrief {
  const taskText = typeof options.task === "string" ? options.task : options.task.text
  const projectRoot = options.projectRoot ?? options.config?.projectRoot ?? (typeof options.task === "string" ? undefined : options.task.projectRoot)
  if (!projectRoot && !options.scan) throw new Error("prepareTask requires a projectRoot or scan result")

  const scan = options.scan ?? scanRepo({ projectRoot: projectRoot!, ignoredDirs: options.config?.ignoredDirs })
  const classification = classifyTask(taskText)
  const relevantFiles = selectRelevantFiles(taskText, scan, options.config?.maxSelectedFiles ?? 8)
  const targetAreas = inferTargetAreas(relevantFiles.map((file) => file.filePath))
  const routeDecision = decideRoute({
    taskText,
    classification,
    mode: options.config?.mode ?? "balanced",
    memoryHits: options.memoryHits ?? 0,
    memoryConfidence: options.memoryConfidence ?? 0,
    localModelEnabled: options.config?.localModel?.enabled ?? false,
    remoteModelEnabled: options.config?.remoteModel?.enabled ?? false,
    hasProjectFiles: scan.filesScanned > 0,
    evidenceConfidence: options.evidenceConfidence ?? averageConfidence(relevantFiles),
  })
  const implementationPlan = buildPlan(classification.taskType, taskText, targetAreas, routeDecision)
  const summary = buildSummary(taskText, classification.taskType, relevantFiles.length, targetAreas)
  const suggestedNextPrompt = buildSuggestedPrompt(taskText, relevantFiles.map((file) => file.filePath))

  return {
    task: taskText,
    classification,
    summary,
    detectedStack: scan.detectedStack,
    targetAreas,
    relevantFiles,
    implementationPlan,
    constraints: ["Keep changes local-first and deterministic.", "Reuse shared core functions from packages/core.", "Do not add remote model calls unless explicitly enabled."],
    risks: ["File selection is rule-based, so verify paths before editing.", "Token estimates are approximate and meant for comparison."],
    suggestedNextPrompt,
    estimatedTokens: estimateSavings(scan, relevantFiles, [summary, ...implementationPlan, suggestedNextPrompt].join("\n")),
  }
}

function averageConfidence(files: Array<{ confidence: number }>): number {
  return files.length > 0 ? files.reduce((sum, file) => sum + file.confidence, 0) / files.length : 0
}
