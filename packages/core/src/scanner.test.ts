import assert from "node:assert/strict"
import { test } from "node:test"
import { classifyTask, scanRepo, selectRelevantFiles } from "./index"
import { createFixture } from "./testUtils"

test("scanRepo detects stack and ignores dependency output", () => {
  const fixture = createFixture()
  try {
    const scan = scanRepo({ projectRoot: fixture.root })
    assert.equal(scan.files.some((file) => file.path.includes("node_modules")), false)
    assert.equal(scan.files.some((file) => file.path === "package.json"), true)
    assert.equal(scan.detectedStack.includes("Next.js"), true)
    assert.equal(scan.detectedStack.includes("Hono"), true)
    assert.equal(scan.detectedStack.includes("MCP SDK"), true)
    assert.equal(scan.detectedStack.includes("TypeScript"), true)
  } finally {
    fixture.cleanup()
  }
})

test("classifyTask handles project questions and feature work", () => {
  assert.equal(classifyTask("Which database is used?").taskType, "project_question")
  assert.equal(classifyTask("Add rate limiting to login").taskType, "feature_plan")
  assert.equal(classifyTask("Wire mcp prepare task tool").taskType, "feature_plan")
})

test("selectRelevantFiles prioritizes task-related paths", () => {
  const fixture = createFixture()
  try {
    const files = selectRelevantFiles("add auth login rate limiting", scanRepo({ projectRoot: fixture.root }))
    assert.equal(files[0].filePath.includes("auth/login"), true)
  } finally {
    fixture.cleanup()
  }
})

test("selectRelevantFiles prefers matching app source over package fallbacks", () => {
  const fixture = createFixture()
  try {
    const files = selectRelevantFiles("wire mcp prepare task tool", scanRepo({ projectRoot: fixture.root }))
    assert.equal(files[0].filePath, "apps/mcp/src/server.ts")
  } finally {
    fixture.cleanup()
  }
})
