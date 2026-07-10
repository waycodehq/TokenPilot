import type { PreparedBrief } from "@waycode/tokenpilot-core"
import type { ProviderStatus } from "@waycode/tokenpilot-providers"

export function printProviderStatus(status: ProviderStatus) {
  const icon = status.enabled ? (status.configured ? "*" : "-") : "-"
  console.log(`  ${icon} ${status.provider}`)
  console.log(`    model: ${status.model}`)
  console.log(`    baseUrl: ${status.baseUrl || "none"}`)
  console.log(`    ${status.reason}`)
}

export function printRoute(route: string[], reason: string) {
  const parts = route.map((step) => {
    if (step === "memory_lookup") return "MEMORY"
    if (step === "local_scan") return "SCAN"
    if (step === "rule_answer") return "RULE"
    if (step === "local_model_plan") return "LOCAL"
    if (step === "context_compression") return "COMPRESS"
    if (step === "remote_escalation") return "REMOTE"
    if (step === "agent_brief") return "BRIEF"
    return step
  })
  printKV("Route", parts.join(" -> "))
  if (reason) printKV("Why", reason)
}

export function printSection(title: string) {
  console.log("")
  console.log(`--- ${title} ---`)
  console.log("")
}

export function divider(): string {
  return "----------------------------------------"
}

export function printKV(key: string, value: unknown) {
  console.log(`  ${key}:`.padEnd(28), value)
}

export function printBar(raw: number, brief: number) {
  const width = 40
  const total = Math.max(raw, 1)
  const rawW = Math.max(1, Math.round((raw / total) * width))
  const briefW = Math.max(1, Math.round((brief / total) * width))
  console.log(`  ${"#".repeat(rawW)} ${raw} tokens (baseline)`)
  console.log(`  ${"=".repeat(briefW)} ${brief} tokens (TokenPilot)`)
}

export function printBrief(brief: PreparedBrief, mode: string) {
  printSection("TokenPilot Brief")
  printKV("Task", brief.task)
  printKV("Type", `${brief.classification.taskType} (${Math.round(brief.classification.confidence * 100)}%)`)
  printKV("Stack", brief.detectedStack.join(", ") || "unknown")
  printKV("Mode", mode)
  console.log("")

  const routeLine = brief.implementationPlan.find((s) => s.startsWith("Route:"))
  const reasonLine = brief.implementationPlan.find((s) => s.startsWith("Reason:"))
  const planSteps = brief.implementationPlan.filter(
    (s) => !s.startsWith("Route:") && !s.startsWith("Reason:") && !s.startsWith("Local model") && !s.startsWith("Remote"),
  )

  if (routeLine) {
    const route = routeLine.replace("Route: ", "").split(" -> ")
    printRoute(routeLine.replace("Route: ", "").split(" → "), reasonLine?.replace("Reason: ", "") ?? "")
    console.log("")
  }

  console.log(brief.summary)
  console.log("")

  printKV("Relevant files", brief.relevantFiles.length)
  for (const file of brief.relevantFiles.slice(0, 5)) {
    console.log(`  - ${file.filePath}`)
  }
  console.log("")

  if (planSteps.length > 0) {
    printKV("Plan", "")
    for (const step of planSteps) {
      console.log(`  - ${step}`)
    }
    console.log("")
  }

  printKV("Raw context", `${brief.estimatedTokens.rawContextTokens} estimated tokens`)
  printKV("Compressed brief", `${brief.estimatedTokens.compressedBriefTokens} estimated tokens`)
  printKV("Estimated saved", `${brief.estimatedTokens.estimatedSavedTokens} tokens (${brief.estimatedTokens.estimatedSavingPercent}%)`)
}
