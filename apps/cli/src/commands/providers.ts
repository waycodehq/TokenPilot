import { Command } from "commander"
import { currentProjectRoot, loadConfig } from "@waycode/tokenpilot-config"
import { listProviderStatus, testProvider } from "@waycode/tokenpilot-providers"
import { divider, printProviderStatus, printSection } from "../ui"

export function providersCommand() {
  return new Command("providers")
    .description("Inspect and test model providers")
    .addCommand(listProvidersCommand())
    .addCommand(testProviderCommand())
}

function listProvidersCommand() {
  return new Command("list").description("List configured providers").action(() => {
    const config = loadConfig(currentProjectRoot())
    printSection("Providers")
    for (const status of listProviderStatus(config)) printProviderStatus(status)
    console.log(divider())
  })
}

function testProviderCommand() {
  return new Command("test")
    .description("Check a provider, optionally making a live model call")
    .argument("<provider>")
    .option("--live")
    .action(async (provider: string, options: { live?: boolean }) => {
      const config = loadConfig(currentProjectRoot())
      try {
        const result = await testProvider(config, provider as any, { live: Boolean(options.live) })
        printProviderStatus(result.status)
        if (!result.result) return console.log("Dry run only. Add --live to call the provider.")
        console.log(`Response: ${result.result.text}`)
        console.log(`Route: ${result.result.route.join(" -> ")}`)
      } catch (error) {
        console.error(`Provider test failed: ${error instanceof Error ? error.message : String(error)}`)
        process.exitCode = 1
      }
    })
}
