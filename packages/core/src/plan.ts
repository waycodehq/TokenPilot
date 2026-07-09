import type { RouteDecision } from "./types"

export function buildSummary(task: string, taskType: string, fileCount: number, targetAreas: string[]): string {
  const areas = targetAreas.length > 0 ? ` Target area: ${targetAreas.join(", ")}.` : ""
  return `Prepare ${taskType.replace("_", " ")} work for: "${task}". ${fileCount} likely relevant file(s) were selected from the local scan.${areas}`
}

export function buildPlan(taskType: string, task: string, targetAreas: string[], route?: RouteDecision): string[] {
  const steps = buildPlanSteps(taskType, task, targetAreas)
  if (!route) return steps
  return [
    `Route: ${route.route.join(" → ")}`,
    `Reason: ${route.reason}`,
    ...(route.shouldCallLocalModel ? ["Local model plan enabled — generating locally."] : []),
    ...(route.shouldCallRemoteModel ? ["Remote escalation needed — will use provider."] : []),
    ...steps,
  ]
}

export function inferTargetAreas(filePaths: string[]): string[] {
  const areas = new Set<string>()
  for (const path of filePaths) {
    if (path.startsWith("apps/mcp/")) areas.add("mcp")
    if (path.startsWith("apps/cli/")) areas.add("cli")
    if (path.startsWith("apps/api/")) areas.add("api")
    if (path.startsWith("apps/web/")) areas.add("web")
    if (path.startsWith("packages/core/")) areas.add("core")
    if (path.startsWith("packages/memory/")) areas.add("memory")
    if (path.startsWith("packages/config/")) areas.add("config")
  }
  return [...areas]
}

export function buildSuggestedPrompt(task: string, filePaths: string[]): string {
  const files = filePaths.length > 0 ? filePaths.join(", ") : "the selected project files"
  return `Use this brief to implement "${task}". Start with ${files}, keep the change scoped, then run tests.`
}

function buildPlanSteps(taskType: string, task: string, targetAreas: string[]): string[] {
  if (taskType === "project_question") return ["Check the selected evidence files first.", "Answer directly from local repo facts.", "Include file paths that support the answer."]
  if (taskType === "debug") return ["Reproduce or inspect the failing path.", "Trace the selected files for the smallest fix.", "Add or update a focused regression test.", "Run the relevant build or test command."]
  if (targetAreas.includes("mcp")) return ["Inspect the MCP server tool registry and request handlers.", "Add or update the tool schema before changing handler logic.", "Route handler work through packages/core instead of duplicating scan or prepare logic.", "Add an MCP client smoke test for tool listing and a representative tool call.", "Run the MCP package build and the workspace test suite."]
  if (targetAreas.includes("cli")) return ["Inspect the command action and current output format.", "Keep command output readable and script-friendly.", "Use shared config, memory, and core helpers instead of local command-only logic.", "Add a CLI smoke test for the command path.", "Run the CLI package build and workspace tests."]
  if (targetAreas.includes("api")) return ["Inspect the route handler and request validation first.", "Keep API responses structured and local-first.", "Call shared core/storage helpers rather than duplicating behavior in the route.", "Add an API smoke test for success and validation paths.", "Run the API package build and workspace tests."]
  if (targetAreas.includes("web")) return ["Inspect the page data loader and existing layout conventions.", "Keep the UI dense, readable, and useful for repeated developer workflows.", "Avoid client-side state unless the interaction needs it.", "Verify the page with a production Next build.", "Run the workspace build before committing."]
  if (task.toLowerCase().includes("test")) return ["Find the narrowest package that owns the behavior.", "Add a focused regression test before broadening coverage.", "Keep fixtures small and deterministic.", "Run the package test and then the root test command."]
  return ["Inspect selected files and confirm the existing pattern.", "Implement the smallest shared change first.", "Wire app surfaces only through shared core logic.", "Add focused tests for the changed behavior.", "Run build and tests before committing."]
}
