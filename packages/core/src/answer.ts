import { selectRelevantFiles } from "./evidence"
import { decideRoute } from "./router"
import { scanRepo } from "./scanner"
import type { EvidenceItem, RouteDecision, ScanResult, TokenPilotConfig } from "./types"

export interface ProjectAnswer {
  question: string
  answer: string
  detectedStack: string[]
  evidence: EvidenceItem[]
  route: string[]
  routeReason: string
}

export interface AnswerOptions {
  question: string
  config?: TokenPilotConfig
  projectRoot?: string
  scan?: ScanResult
  memoryHits?: number
  memoryConfidence?: number
  evidenceConfidence?: number
}

export function answerProjectQuestion(options: AnswerOptions): ProjectAnswer {
  const projectRoot = options.projectRoot ?? options.config?.projectRoot
  if (!projectRoot && !options.scan) {
    throw new Error("answerProjectQuestion requires a projectRoot or scan result")
  }

  const scan =
    options.scan ??
    scanRepo({
      projectRoot: projectRoot!,
      ignoredDirs: options.config?.ignoredDirs,
    })
  const evidence = selectRelevantFiles(options.question, scan, options.config?.maxSelectedFiles ?? 8)

  const routeDecision = decideRoute({
    taskText: options.question,
    classification: {
      taskType: "project_question",
      difficulty: options.question.length > 120 ? "hard" : "easy",
      confidence: evidence.length > 0 ? Math.min(0.9, 0.5 + evidence.length * 0.1) : 0.3,
      reasons: ["Project question with local scan evidence"],
      likelyNeedsRemote: evidence.length === 0,
    },
    mode: options.config?.mode ?? "balanced",
    memoryHits: options.memoryHits ?? 0,
    memoryConfidence: options.memoryConfidence ?? 0,
    localModelEnabled: options.config?.localModel?.enabled ?? false,
    remoteModelEnabled: options.config?.remoteModel?.enabled ?? false,
    hasProjectFiles: scan.filesScanned > 0,
    evidenceConfidence: options.evidenceConfidence ?? (evidence.length > 0
      ? evidence.reduce((sum, f) => sum + f.confidence, 0) / evidence.length
      : 0),
  })

  return {
    question: options.question,
    answer: buildAnswer(options.question, scan, evidence),
    detectedStack: scan.detectedStack,
    evidence,
    route: routeDecision.route,
    routeReason: routeDecision.reason,
  }
}

function buildAnswer(question: string, scan: ScanResult, evidence: EvidenceItem[]): string {
  const normalized = question.toLowerCase()

  if (normalized.includes("stack") || normalized.includes("framework")) {
    return scan.detectedStack.length > 0
      ? `Detected stack: ${scan.detectedStack.join(", ")}.`
      : "No framework or stack signal was detected from the local scan."
  }

  if (normalized.includes("database") || normalized.includes("db")) {
    const dbSignal = scan.detectedStack.find((item) => ["Prisma", "Drizzle"].includes(item))
    return dbSignal
      ? `The project has a database/ORM signal: ${dbSignal}.`
      : "No database or ORM signal was detected from the local scan."
  }

  if (normalized.includes("where") || normalized.includes("file")) {
    const paths = evidence.map((item) => item.filePath).slice(0, 5)
    return paths.length > 0
      ? `The most relevant local files are: ${paths.join(", ")}.`
      : "No strongly relevant file was found from the local scan."
  }

  return evidence.length > 0
    ? `I found ${evidence.length} likely relevant file(s). Start with ${evidence[0].filePath}.`
    : "I could not find strong local evidence for that question."
}
