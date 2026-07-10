import { answerProjectQuestion, prepareTask, scanRepo } from "@waycode/tokenpilot-core"
import { currentProjectRoot, loadConfig } from "@waycode/tokenpilot-config"
import { createMemoryItem, LocalJsonMemory, memoryPath } from "@waycode/tokenpilot-memory"

export async function callTokenPilotTool(name: string, args: Record<string, unknown> = {}) {
  const projectRoot = typeof args.projectRoot === "string" ? args.projectRoot : currentProjectRoot()
  const config = loadConfig(projectRoot)

  if (name === "tokenpilot_scan_repo") {
    return jsonResult({ route: ["local_scan"], result: scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs }) })
  }
  if (name === "tokenpilot_answer_project_question") {
    return jsonResult({ route: ["memory_lookup", "local_scan", "rule_answer"], result: answerProjectQuestion({ question: requiredString(args.question, "question"), config }) })
  }
  if (name === "tokenpilot_prepare_task") {
    return jsonResult({ route: ["memory_lookup", "local_scan", "context_compression", "agent_brief"], result: prepareTask({ task: requiredString(args.task, "task"), config }) })
  }
  if (name === "tokenpilot_search_memory") {
    return jsonResult({ route: ["memory_lookup"], result: await new LocalJsonMemory(memoryPath(projectRoot)).search(requiredString(args.query, "query")) })
  }
  if (name === "tokenpilot_write_memory") {
    return jsonResult({
      route: ["memory_write"],
      result: await new LocalJsonMemory(memoryPath(projectRoot)).write(createMemoryItem({
        type: "implementation_note",
        title: requiredString(args.title, "title"),
        summary: requiredString(args.summary, "summary"),
        tags: strings(args.tags),
        evidencePaths: strings(args.evidencePaths),
      })),
    })
  }
  if (name === "tokenpilot_get_rules") return jsonResult({ route: ["local_scan"], result: config })
  throw new Error(`Unknown tool: ${name}`)
}

function jsonResult(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] }
}

function requiredString(value: unknown, name: string): string {
  if (typeof value !== "string" || value.trim().length === 0) throw new Error(`Missing required string argument: ${name}`)
  return value
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []
}
