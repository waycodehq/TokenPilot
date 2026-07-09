import assert from "node:assert/strict"
import { test } from "node:test"
import { prepareTask } from "./index"
import { createFixture } from "./testUtils"

test("prepareTask returns a compact implementation brief", () => {
  const fixture = createFixture()
  try {
    const brief = prepareTask({ task: "Add rate limiting to login", projectRoot: fixture.root })
    assert.equal(brief.classification.taskType, "feature_plan")
    assert.ok(brief.relevantFiles.length > 0)
    assert.ok(brief.estimatedTokens.compressedBriefTokens > 0)
    assert.ok(brief.suggestedNextPrompt.includes("Add rate limiting"))
  } finally {
    fixture.cleanup()
  }
})

test("prepareTask adapts implementation plan to target area", () => {
  const fixture = createFixture()
  try {
    const brief = prepareTask({ task: "Wire mcp prepare task tool", projectRoot: fixture.root })
    assert.equal(brief.targetAreas.includes("mcp"), true)
    assert.ok(brief.implementationPlan.some((step) => step.includes("MCP") || step.includes("Route:")))
  } finally {
    fixture.cleanup()
  }
})

test("prepareTask includes route decision in plan", () => {
  const fixture = createFixture()
  try {
    const brief = prepareTask({ task: "Add rate limiting to login", projectRoot: fixture.root })
    const routeLine = brief.implementationPlan.find((s) => s.startsWith("Route:"))
    assert.ok(routeLine, "Route line should be present in implementation plan")
    assert.ok(routeLine!.includes("→"), "Route should show path with arrows")
  } finally {
    fixture.cleanup()
  }
})
