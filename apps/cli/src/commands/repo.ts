import { Command } from "commander"
import { answerProjectQuestion, scanRepo } from "@waycode/tokenpilot-core"
import { currentProjectRoot, initConfig, loadConfig } from "@waycode/tokenpilot-config"
import { LocalJsonMemory, memoryPath, RunStore, runsPath } from "@waycode/tokenpilot-memory"
import { buildRunReport } from "../reports"
import { divider, printKV, printRoute, printSection } from "../ui"

export function registerRepoCommands(program: Command) {
  program.command("init").description("Initialize TokenPilot config in the current project").option("-m, --mode <mode>", "routing mode").action(async (options: { mode?: string }) => {
    const root = currentProjectRoot()
    const config = initConfig(root, options.mode as any)
    new LocalJsonMemory(memoryPath(root)).ensure()
    console.log("TokenPilot initialized")
    console.log("Config: .tokenpilot/config.json")
    console.log(`Mode: ${config.mode}`)
  })

  program.command("scan").description("Scan the repository and detect stack").action(async () => {
    const root = currentProjectRoot()
    const config = loadConfig(root)
    const scan = scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs })
    const report = buildRunReport({
      task: "scan repository",
      route: ["local_scan"],
      routeReason: "Local repository scan requested",
      filesScanned: scan.filesScanned,
      filesSelected: scan.importantFiles.length,
      mode: config.mode,
      output: scan,
    })
    await new RunStore(runsPath(root)).write(report)

    printSection("TokenPilot Scan")
    printKV("Files scanned", scan.filesScanned)
    printKV("Detected stack", scan.detectedStack.join(", ") || "none")
    printKV("Important files", scan.importantFiles.map((file) => file.filePath).join(", ") || "none")
    printKV("Route", report.route.join(" -> "))
    printKV("Run ID", report.runId)
    console.log(divider())
  })

  program.command("ask").description("Answer a project question from local evidence").argument("<question>", "the question to answer").action(async (question: string) => {
    const root = currentProjectRoot()
    const config = loadConfig(root)
    const memory = new LocalJsonMemory(memoryPath(root))
    const remembered = await memory.search(question)
    const scan = scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs })
    const answer = answerProjectQuestion({ question, config, scan, memoryHits: remembered.length, memoryConfidence: remembered[0]?.confidence ?? 0 })
    const route = remembered.length > 0 ? ["memory_lookup", ...answer.route] : answer.route
    const report = buildRunReport({ task: question, route, routeReason: answer.routeReason, filesScanned: scan.filesScanned, filesSelected: answer.evidence.length, mode: config.mode, output: { ...answer, memoryMatches: remembered } })
    await new RunStore(runsPath(root)).write(report)

    printSection("TokenPilot Answer")
    printKV("Question", question)
    printRoute(report.route, answer.routeReason)
    console.log("")
    console.log(answer.answer)
    console.log("")
    printKV("Evidence", answer.evidence.map((file) => file.filePath).join(", ") || "none")
    printKV("Mode", config.mode)
    if (remembered.length > 0) printKV("Memory matches", remembered.length)
    printKV("Run ID", report.runId)
    console.log(divider())
  })
}
