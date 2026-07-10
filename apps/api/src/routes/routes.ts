import { Hono, type Context } from "hono"
import { answerProjectQuestion, prepareTask, scanRepo } from "@waycode/tokenpilot-core"
import { currentProjectRoot, initConfig, loadConfig } from "@waycode/tokenpilot-config"
import { createMemoryItem, LocalJsonMemory, memoryPath, RunStore, runsPath } from "@waycode/tokenpilot-memory"
import { listProviderStatus, testProvider } from "@waycode/tokenpilot-providers"

export function registerRoutes(app: Hono) {
  app.get("/api/health", (c) => c.json({ status: "ok", service: "tokenpilot-api" }))
  app.get("/api/scan", (c) => {
    const config = loadConfig(projectRoot())
    return c.json({ route: ["local_scan"], mode: config.mode, scan: scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs }) })
  })
  app.post("/api/ask", async (c) => {
    const body = await c.req.json<{ question?: string }>()
    if (!body.question) return c.json({ error: "question is required" }, 400)
    const config = loadConfig(projectRoot())
    return c.json({ ...answerProjectQuestion({ question: body.question, config }), mode: config.mode })
  })
  app.post("/api/prepare", async (c) => {
    const body = await c.req.json<{ task?: string }>()
    if (!body.task) return c.json({ error: "task is required" }, 400)
    const config = loadConfig(projectRoot())
    return c.json({ ...prepareTask({ task: body.task, config }), mode: config.mode })
  })
  app.get("/api/runs", async (c) => c.json({ runs: await new RunStore(runsPath(projectRoot())).list() }))
  app.get("/api/runs/:id", async (c) => {
    const run = await new RunStore(runsPath(projectRoot())).get(c.req.param("id"))
    return run ? c.json({ run }) : c.json({ error: "run not found" }, 404)
  })
  app.get("/api/memory", async (c) => c.json({ items: await new LocalJsonMemory(memoryPath(projectRoot())).list() }))
  app.post("/api/memory", async (c) => writeMemory(c))
  app.delete("/api/memory/:id", async (c) => {
    await new LocalJsonMemory(memoryPath(projectRoot())).delete(c.req.param("id"))
    return c.json({ ok: true })
  })
  app.get("/api/rules", (c) => c.json({ config: loadConfig(projectRoot()) }))
  app.post("/api/rules", (c) => c.json({ config: initConfig(projectRoot()) }))
  app.get("/api/providers", (c) => c.json({ providers: listProviderStatus(loadConfig(projectRoot())) }))
  app.post("/api/providers/test", async (c) => {
    const body: { provider?: string; live?: boolean } = await c.req.json().catch(() => ({}))
    const config = loadConfig(projectRoot())
    return c.json(await testProvider(config, (body.provider ?? config.providers.defaultProvider) as any, { live: Boolean(body.live) }))
  })
}

async function writeMemory(c: Context) {
  const body = await c.req.json<{ title?: string; summary?: string; tags?: string[]; evidencePaths?: string[] }>()
  if (!body.title || !body.summary) return c.json({ error: "title and summary are required" }, 400)
  const item = await new LocalJsonMemory(memoryPath(projectRoot())).write(createMemoryItem({
    type: "implementation_note",
    title: body.title,
    summary: body.summary,
    tags: body.tags,
    evidencePaths: body.evidencePaths,
  }))
  return c.json({ item }, 201)
}

function projectRoot(): string {
  return currentProjectRoot()
}
