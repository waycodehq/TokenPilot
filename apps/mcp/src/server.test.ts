import assert from "node:assert/strict"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { callTokenPilotTool, tokenPilotTools } from "./server.js"

function createFixture() {
  const root = join(tmpdir(), `tokenpilot-mcp-${Date.now()}-${Math.random().toString(16).slice(2)}`)
  mkdirSync(join(root, "apps/mcp/src"), { recursive: true })
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({
      devDependencies: {
        typescript: "5.5.0",
      },
    }),
  )
  writeFileSync(
    join(root, "apps/mcp/package.json"),
    JSON.stringify({
      dependencies: {
        "@modelcontextprotocol/sdk": "0.5.0",
      },
    }),
  )
  writeFileSync(join(root, "apps/mcp/src/server.ts"), "export const name = 'mcp'\n")

  return {
    root,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  }
}

test("MCP server lists and calls TokenPilot tools", async () => {
  const fixture = createFixture()
  try {
    assert.equal(tokenPilotTools.some((tool: { name: string }) => tool.name === "tokenpilot_prepare_task"), true)

    const result = await callTokenPilotTool("tokenpilot_prepare_task", {
      task: "wire mcp prepare task tool",
      projectRoot: fixture.root,
    })
    const content = result.content as Array<{ type: string; text?: string }>
    const text = content[0]?.type === "text" ? content[0].text ?? "" : ""
    const parsed = JSON.parse(text)

    assert.equal(parsed.result.classification.taskType, "feature_plan")
    assert.equal(parsed.result.targetAreas.includes("mcp"), true)
  } finally {
    fixture.cleanup()
  }
})
