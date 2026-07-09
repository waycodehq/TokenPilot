import assert from "node:assert/strict"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { runCli } from "./index.js"

function createFixture() {
  const root = join(tmpdir(), `tokenpilot-cli-${Date.now()}-${Math.random().toString(16).slice(2)}`)
  mkdirSync(join(root, "apps/web"), { recursive: true })
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({
      devDependencies: {
        typescript: "5.5.0",
      },
    }),
  )
  writeFileSync(
    join(root, "apps/web/package.json"),
    JSON.stringify({
      dependencies: {
        next: "14.2.0",
        react: "18.3.0",
      },
    }),
  )

  return {
    root,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  }
}

test("scan command prints stack and writes a run report", async () => {
  const fixture = createFixture()
  const originalCwd = process.cwd()
  const originalLog = console.log
  const lines: string[] = []

  try {
    process.chdir(fixture.root)
    console.log = (...args: unknown[]) => {
      lines.push(args.join(" "))
    }
    await runCli([process.execPath, "tokenpilot", "scan"])

    const output = lines.join("\n")

    assert.match(output, /TokenPilot Scan/)
    assert.match(output, /Next\.js/)
    assert.match(output, /Run ID:.*run_/)
  } finally {
    console.log = originalLog
    process.chdir(originalCwd)
    fixture.cleanup()
  }
})
