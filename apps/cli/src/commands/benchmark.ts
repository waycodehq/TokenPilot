import { existsSync, readFileSync } from "node:fs"
import { Command } from "commander"
import { prepareTask, scanRepo, type BenchmarkResult, type BenchmarkTask } from "@waycode/tokenpilot-core"
import { currentProjectRoot, loadConfig } from "@waycode/tokenpilot-config"
import { routeFromPlan, routeReasonFromPlan } from "../reports"
import { divider, printKV, printSection } from "../ui"

export function registerBenchmarkCommand(program: Command) {
  program.command("benchmark").description("Run a benchmark against a task set").argument("[tasks-file]").action(async (tasksFile?: string) => {
    const root = currentProjectRoot()
    const config = loadConfig(root)
    const tasks = loadBenchmarkTasks(tasksFile)
    const results: BenchmarkResult[] = []

    printSection("TokenPilot Benchmark")
    printKV("Mode", config.mode)
    printKV("Tasks", tasks.length)
    console.log("")

    for (const task of tasks) {
      const start = Date.now()
      const scan = scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs })
      const brief = prepareTask({ task: task.task, config, scan })
      const tok = brief.estimatedTokens
      results.push({
        taskId: task.id,
        task: task.task,
        type: task.type,
        route: routeFromPlan(brief.implementationPlan),
        routeReason: routeReasonFromPlan(brief.implementationPlan),
        rawContextTokens: tok.rawContextTokens,
        compressedBriefTokens: tok.compressedBriefTokens,
        savedTokens: tok.estimatedSavedTokens,
        savingPercent: tok.estimatedSavingPercent,
        localModelCalls: 0,
        remoteCalls: 0,
        paidTokens: tok.compressedBriefTokens,
        durationMs: Date.now() - start,
      })
      printTaskResult(task.id, task.task, results[results.length - 1])
    }

    printSummary(results)
  })
}

function printTaskResult(id: string, task: string, result: BenchmarkResult) {
  printKV(id, task)
  printKV("  Route", result.route.join(" -> "))
  printKV("  Raw", `${result.rawContextTokens} -> Brief ${result.compressedBriefTokens} (${result.savingPercent}% saved)`)
  printKV("  Duration", `${result.durationMs}ms`)
  console.log("")
}

function printSummary(results: BenchmarkResult[]) {
  const totalRaw = results.reduce((s, r) => s + r.rawContextTokens, 0)
  const totalBrief = results.reduce((s, r) => s + r.compressedBriefTokens, 0)
  const totalSaved = results.reduce((s, r) => s + r.savedTokens, 0)
  const totalPct = totalRaw > 0 ? Math.round((totalSaved / totalRaw) * 100) : 0
  printSection("Summary")
  printKV("Total raw context", `${totalRaw} tokens`)
  printKV("Total brief output", `${totalBrief} tokens`)
  printKV("Total saved", `${totalSaved} tokens (${totalPct}%)`)
  printKV("Total time", `${results.reduce((s, r) => s + r.durationMs, 0)}ms`)
  printKV("Local-only tasks", results.filter((r) => !r.route.includes("remote_escalation")).length)
  printKV("Remote escalations", results.filter((r) => r.route.includes("remote_escalation")).length)
  console.log(divider())
}

function loadBenchmarkTasks(tasksFile?: string): BenchmarkTask[] {
  if (tasksFile && existsSync(tasksFile)) return JSON.parse(readFileSync(tasksFile, "utf8")) as BenchmarkTask[]
  return [
    { id: "q_stack", type: "project_question", task: "What stack does this project use?", expectedRoute: "local" },
    { id: "q_db", type: "project_question", task: "Which database is used?", expectedRoute: "local" },
    { id: "feature_rate_limit", type: "feature_plan", task: "Add rate limiting to login routes", expectedRoute: "local_compress" },
  ]
}
