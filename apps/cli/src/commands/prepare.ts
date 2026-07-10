import { Command } from "commander"
import { prepareTask, scanRepo } from "@waycode/tokenpilot-core"
import { currentProjectRoot, loadConfig } from "@waycode/tokenpilot-config"
import { createMemoryItem, LocalJsonMemory, memoryPath, RunStore, runsPath } from "@waycode/tokenpilot-memory"
import { callRoutedProvider, printProviderCall } from "../providerRoute"
import { buildRunReport, routeFromPlan, routeLine, routeReasonFromPlan } from "../reports"
import { divider, printBar, printBrief, printKV, printSection } from "../ui"

export function registerPrepareCommands(program: Command) {
  program
    .command("prepare")
    .description("Prepare a compact implementation brief for a task")
    .argument("<task>", "the task description")
    .option("--live-provider", "call the selected provider when the route asks for it")
    .action(async (task: string, options: { liveProvider?: boolean }) => {
      const root = currentProjectRoot()
      const config = loadConfig(root)
      const scan = scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs })
      const brief = prepareTask({ task, config, scan })
      const providerCall = options.liveProvider ? await callRoutedProvider(config, brief) : null
      const memoryItem = await writeTaskMemory(root, task, brief)
      const report = buildRunReport({
        task,
        route: routeFromPlan(brief.implementationPlan),
        routeReason: routeReasonFromPlan(brief.implementationPlan),
        filesScanned: scan.filesScanned,
        filesSelected: brief.relevantFiles.length,
        paidTokensAvoidedEstimated: brief.estimatedTokens.estimatedSavedTokens,
        mode: config.mode,
        output: providerCall ? { ...brief, providerCall } : brief,
        memoryWritten: true,
        providerResult: providerCall?.result,
      })
      await new RunStore(runsPath(root)).write(report)
      printBrief(brief, config.mode)
      if (providerCall) printProviderCall(providerCall)
      printKV("Memory written", memoryItem.id)
      printKV("Run ID", report.runId)
      console.log(divider())
    })

  program
    .command("compare")
    .description("Show baseline vs TokenPilot token comparison")
    .argument("<task>", "the task description")
    .action(async (task: string) => printComparison(task))
}

async function writeTaskMemory(root: string, task: string, brief: ReturnType<typeof prepareTask>) {
  return new LocalJsonMemory(memoryPath(root)).write(createMemoryItem({
    type: "task_summary",
    title: task,
    summary: brief.summary,
    evidencePaths: brief.relevantFiles.map((file) => file.filePath),
    tags: [brief.classification.taskType],
    confidence: brief.classification.confidence,
  }))
}

async function printComparison(task: string) {
  const config = loadConfig(currentProjectRoot())
  const scan = scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs })
  const brief = prepareTask({ task, config, scan })
  const tok = brief.estimatedTokens

  printSection("Token Comparison")
  printKV("Task", task)
  printKV("Mode", config.mode)
  console.log("")
  printKV("Files scanned", scan.filesScanned)
  printKV("Files selected", brief.relevantFiles.length)
  console.log("")
  printKV("Baseline context (raw files)", `${tok.rawContextTokens} estimated tokens`)
  printKV("TokenPilot brief", `${tok.compressedBriefTokens} estimated tokens`)
  printKV("Estimated saved", `${tok.estimatedSavedTokens} tokens`)
  printKV("Estimated reduction", `${tok.estimatedSavingPercent}%`)
  console.log("")
  printBar(tok.rawContextTokens, tok.compressedBriefTokens)
  console.log("")
  printKV("Route", routeLine(brief.implementationPlan).replace("Route: ", ""))
  printKV("Run ID", `run_${Date.now().toString(36)}`)
  console.log(divider())
}
