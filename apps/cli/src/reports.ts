import type { ProviderResult } from "@waycode/tokenpilot-providers"
import type { RunReport } from "@waycode/tokenpilot-core"

export function buildRunReport(input: {
  task: string
  route: string[]
  routeReason: string
  filesScanned: number
  filesSelected: number
  paidTokensAvoidedEstimated?: number
  mode: string
  output: unknown
  memoryWritten?: boolean
  providerResult?: ProviderResult
}): RunReport {
  const saving = input.paidTokensAvoidedEstimated ?? 0
  return {
    runId: `run_${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
    task: input.task,
    route: input.route,
    routeReason: input.routeReason,
    routeSteps: input.route.map((step) => ({
      step,
      ...(["local_model_plan", "remote_escalation"].includes(step) && input.providerResult
        ? { provider: input.providerResult.provider, model: input.providerResult.model }
        : {}),
    })),
    filesScanned: input.filesScanned,
    filesSelected: input.filesSelected,
    remoteCalls: input.route.includes("remote_escalation") ? 1 : 0,
    localModelCalls: input.route.includes("local_model_plan") ? 1 : 0,
    paidTokensEstimated: input.route.includes("remote_escalation") ? saving : 0,
    paidTokensAvoidedEstimated: saving,
    savingPercentEstimated: saving > 0 ? 50 : 0,
    memoryWritten: input.memoryWritten ?? false,
    mode: input.mode as any,
    output: input.output,
  }
}

export function routeFromPlan(plan: string[]): string[] {
  return routeLine(plan).replace("Route: ", "").split(" → ")
}

export function routeReasonFromPlan(plan: string[]): string {
  return plan.find((s) => s.startsWith("Reason:"))?.replace("Reason: ", "") ?? ""
}

export function routeLine(plan: string[]): string {
  return plan.find((s) => s.startsWith("Route:")) ?? "Route: local_scan → context_compression → agent_brief"
}
