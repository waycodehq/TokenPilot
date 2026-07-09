#!/usr/bin/env node
import { createProgram } from "./commands"

export async function runCli(argv = process.argv) {
  await createProgram().parseAsync(argv)
}

if (require.main === module) {
  void runCli()
}
