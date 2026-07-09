import type { RouteDecision, TaskClassification, TokenPilotMode } from "./types"

export interface RouteInput {
  taskText: string
  classification: TaskClassification
  mode: TokenPilotMode
  memoryHits: number
  memoryConfidence: number
  localModelEnabled: boolean
  remoteModelEnabled: boolean
  hasProjectFiles: boolean
  evidenceConfidence: number
}

const MODE_THRESHOLDS: Record<TokenPilotMode, {
  remoteConfidenceThreshold: number
  localModelConfidenceThreshold: number
  ruleAnswerMinConfidence: number
  memoryTrustThreshold: number
  localBias: "low" | "medium" | "high" | "very_high"
}> = {
  safe: {
    remoteConfidenceThreshold: 0.85,
    localModelConfidenceThreshold: 0.80,
    ruleAnswerMinConfidence: 0.85,
    memoryTrustThreshold: 0.80,
    localBias: "medium",
  },
  balanced: {
    remoteConfidenceThreshold: 0.65,
    localModelConfidenceThreshold: 0.60,
    ruleAnswerMinConfidence: 0.65,
    memoryTrustThreshold: 0.60,
    localBias: "high",
  },
  aggressive: {
    remoteConfidenceThreshold: 0.40,
    localModelConfidenceThreshold: 0.35,
    ruleAnswerMinConfidence: 0.40,
    memoryTrustThreshold: 0.35,
    localBias: "very_high",
  },
}

export function decideRoute(input: RouteInput): RouteDecision {
  const { classification, mode, memoryHits, memoryConfidence, localModelEnabled, remoteModelEnabled, hasProjectFiles, evidenceConfidence } = input
  const thresholds = MODE_THRESHOLDS[mode]
  const route: RouteDecision["route"] = []
  let shouldCallLocalModel = false
  let shouldCallRemoteModel = false
  let reason = ""

  if (memoryHits > 0 && memoryConfidence >= thresholds.memoryTrustThreshold) {
    route.push("memory_lookup")
    if (classification.taskType === "project_question" && memoryConfidence >= thresholds.ruleAnswerMinConfidence) {
      route.push("rule_answer")
      reason = `Memory hit with confidence ${Math.round(memoryConfidence * 100)}% — answering from local memory.`
      return { route, shouldCallLocalModel: false, shouldCallRemoteModel: false, reason }
    }
  }

  route.push("local_scan")
  if (classification.taskType === "project_question" && classification.confidence >= thresholds.ruleAnswerMinConfidence && evidenceConfidence >= thresholds.ruleAnswerMinConfidence) {
    route.push("rule_answer")
    reason = `High-confidence project question (${Math.round(classification.confidence * 100)}%) with strong local evidence — rule answer sufficient.`
    return { route, shouldCallLocalModel: false, shouldCallRemoteModel: false, reason }
  }

  if (!hasProjectFiles) {
    route.push("remote_escalation")
    shouldCallRemoteModel = remoteModelEnabled
    reason = "No project files found — cannot answer locally."
    return { route, shouldCallLocalModel: false, shouldCallRemoteModel, reason }
  }

  const confidence = Math.min(classification.confidence, evidenceConfidence)

  if (classification.difficulty === "easy" && confidence >= thresholds.ruleAnswerMinConfidence) {
    route.push("context_compression")
    route.push("rule_answer")
    reason = `Easy ${classification.taskType} task with good confidence — rule answer is reliable.`
    return { route, shouldCallLocalModel: false, shouldCallRemoteModel: false, reason }
  }

  if (localModelEnabled && confidence >= thresholds.localModelConfidenceThreshold) {
    route.push("context_compression")
    route.push("local_model_plan")
    shouldCallLocalModel = true
    reason = `${classification.taskType} task with confidence ${Math.round(confidence * 100)}% — local model can plan this.`
    return { route, shouldCallLocalModel, shouldCallRemoteModel: false, reason }
  }

  if (localModelEnabled && confidence >= thresholds.remoteConfidenceThreshold * 0.6 && classification.difficulty !== "hard") {
    route.push("context_compression")
    route.push("local_model_plan")
    shouldCallLocalModel = true
    reason = `${classification.taskType} task — attempting local model before considering remote.`
    return { route, shouldCallLocalModel, shouldCallRemoteModel: false, reason }
  }

  route.push("context_compression")

  if (remoteModelEnabled && confidence < thresholds.remoteConfidenceThreshold) {
    route.push("remote_escalation")
    shouldCallRemoteModel = true
    reason = `Low confidence (${Math.round(confidence * 100)}%) below remote threshold (${Math.round(thresholds.remoteConfidenceThreshold * 100)}%) — escalating to remote model.`
    return { route, shouldCallLocalModel, shouldCallRemoteModel, reason }
  }

  if (localModelEnabled) {
    route.push("local_model_plan")
    shouldCallLocalModel = true
    reason = `Attempting local model plan for ${classification.taskType} task.`
  } else {
    route.push("rule_answer")
    reason = `Using rule-based answer for ${classification.taskType} task (no local model enabled).`
  }

  return { route, shouldCallLocalModel, shouldCallRemoteModel, reason }
}
