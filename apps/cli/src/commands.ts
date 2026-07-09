import { Command } from "commander"
import { registerBenchmarkCommand } from "./commands/benchmark"
import { memoryCommand } from "./commands/memory"
import { registerModeServeCommands } from "./commands/modeServe"
import { registerPrepareCommands } from "./commands/prepare"
import { providersCommand } from "./commands/providers"
import { registerRepoCommands } from "./commands/repo"

export function createProgram() {
  const program = new Command()
    .name("tokenpilot")
    .description("Local-first routing and planning layer for AI coding agents")
    .version("0.1.0")

  registerRepoCommands(program)
  registerPrepareCommands(program)
  registerBenchmarkCommand(program)
  program.addCommand(memoryCommand())
  program.addCommand(providersCommand())
  registerModeServeCommands(program)

  return program
}
