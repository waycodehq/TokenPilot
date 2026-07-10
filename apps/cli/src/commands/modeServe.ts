import { Command } from "commander"
import { currentProjectRoot, initConfig, loadConfig } from "@waycode/tokenpilot-config"
import { startServe } from "../serve"
import { divider, printKV, printSection } from "../ui"

export function registerModeServeCommands(program: Command) {
  program.command("mode").description("Show or set the routing mode").argument("[mode]").action((mode?: string) => {
    const root = currentProjectRoot()
    if (mode) {
      if (!["safe", "balanced", "aggressive"].includes(mode)) {
        console.error(`Invalid mode: ${mode}. Use safe, balanced, or aggressive.`)
        process.exitCode = 1
        return
      }
      printKV("Mode set to", initConfig(root, mode as any).mode)
      return
    }
    const config = loadConfig(root)
    printSection("Current Mode")
    printKV("Mode", config.mode)
    console.log("\n  safe       - More remote calls, higher confidence")
    console.log("  balanced   - Best tradeoff (default)")
    console.log("  aggressive - Lowest token usage, more local answers\n")
    console.log("  Use: tokenpilot mode <safe|balanced|aggressive> to change")
    console.log(divider())
  })

  program.command("serve").description("Start the local API and dashboard").action(() => startServe(currentProjectRoot()))
}
