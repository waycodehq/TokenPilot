import type { TaskClassification } from "./types"

const projectQuestionWords = ["what", "which", "where", "how", "does", "is", "are"]
const featureWords = ["add", "build", "create", "implement", "support", "integrate", "wire", "connect"]
const debugWords = ["fix", "bug", "error", "crash", "failing", "broken", "issue"]
const refactorWords = ["refactor", "cleanup", "rename", "simplify", "restructure"]
const explainWords = ["explain", "summarize", "describe", "walkthrough"]

export function classifyTask(text: string): TaskClassification {
  const normalized = text.trim().toLowerCase()
  const tokens = normalized.split(/\W+/).filter(Boolean)
  const reasons: string[] = []

  const score = {
    project_question: countMatches(tokens, projectQuestionWords),
    feature_plan: countMatches(tokens, featureWords),
    debug: countMatches(tokens, debugWords),
    refactor: countMatches(tokens, refactorWords),
    explain: countMatches(tokens, explainWords),
  }

  if (normalized.endsWith("?")) {
    score.project_question += 2
    reasons.push("question mark detected")
  }

  if (normalized.includes("where is") || normalized.includes("which file")) {
    score.project_question += 2
    reasons.push("repository lookup wording detected")
  }

  const [taskType, bestScore] = Object.entries(score).sort((a, b) => b[1] - a[1])[0] as [
    TaskClassification["taskType"],
    number,
  ]

  if (bestScore > 0) reasons.push(`matched ${taskType.replace("_", " ")} keywords`)

  const difficulty = normalized.length > 180 || tokens.length > 28 ? "hard" : bestScore >= 2 ? "medium" : "easy"
  const confidence = Math.min(0.95, bestScore === 0 ? 0.35 : 0.55 + bestScore * 0.15)

  return {
    taskType: bestScore === 0 ? "unknown" : taskType,
    difficulty,
    confidence,
    reasons: reasons.length > 0 ? reasons : ["no strong local rule matched"],
    likelyNeedsRemote: confidence < 0.5 || difficulty === "hard",
  }
}

function countMatches(tokens: string[], words: string[]): number {
  return tokens.filter((token) => words.includes(token)).length
}
