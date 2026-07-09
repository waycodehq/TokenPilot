import assert from "node:assert/strict"
import { test } from "node:test"
import { decideRoute } from "./router"

test("decideRoute returns memory route for high-confidence memory hits", () => {
  const result = decideRoute({
    taskText: "What database is used?",
    classification: { taskType: "project_question", difficulty: "easy", confidence: 0.9, reasons: ["test"], likelyNeedsRemote: false },
    mode: "balanced",
    memoryHits: 1,
    memoryConfidence: 0.85,
    localModelEnabled: false,
    remoteModelEnabled: false,
    hasProjectFiles: true,
    evidenceConfidence: 0.8,
  })
  assert.ok(result.route.includes("memory_lookup"))
  assert.equal(result.shouldCallLocalModel, false)
  assert.equal(result.shouldCallRemoteModel, false)
})

test("decideRoute escalates to remote when confidence is low in safe mode", () => {
  const result = decideRoute({
    taskText: "Unknown complex task",
    classification: { taskType: "unknown", difficulty: "hard", confidence: 0.2, reasons: ["test"], likelyNeedsRemote: true },
    mode: "safe",
    memoryHits: 0,
    memoryConfidence: 0,
    localModelEnabled: false,
    remoteModelEnabled: true,
    hasProjectFiles: true,
    evidenceConfidence: 0.15,
  })
  assert.ok(result.route.includes("remote_escalation"))
  assert.equal(result.shouldCallRemoteModel, true)
})

test("decideRoute aggressive mode keeps more routes local", () => {
  const result = decideRoute({
    taskText: "Medium complexity task",
    classification: { taskType: "feature_plan", difficulty: "medium", confidence: 0.45, reasons: ["test"], likelyNeedsRemote: false },
    mode: "aggressive",
    memoryHits: 0,
    memoryConfidence: 0,
    localModelEnabled: true,
    remoteModelEnabled: true,
    hasProjectFiles: true,
    evidenceConfidence: 0.5,
  })
  assert.ok(!result.route.includes("remote_escalation"), "Aggressive mode should avoid remote")
  assert.ok(result.route.includes("local_model_plan") || result.route.includes("rule_answer"))
})
