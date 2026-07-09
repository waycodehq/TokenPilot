import assert from "node:assert/strict"
import { test } from "node:test"
import { app } from "./server"

test("health endpoint returns service status", async () => {
  const response = await app.fetch(new Request("http://localhost/api/health"))
  const body = await response.json()

  assert.equal(response.status, 200)
  assert.deepEqual(body, { status: "ok", service: "tokenpilot-api" })
})

test("prepare endpoint requires a task", async () => {
  const response = await app.fetch(
    new Request("http://localhost/api/prepare", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    }),
  )
  const body = await response.json()

  assert.equal(response.status, 400)
  assert.equal(body.error, "task is required")
})
