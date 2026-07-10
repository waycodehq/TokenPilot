import { createServer, type IncomingMessage } from "node:http"
import { Readable } from "node:stream"
import { Hono } from "hono"
import { envNumber } from "@waycode/tokenpilot-config"
import { registerRoutes } from "./routes/routes"

export const app = new Hono()
registerRoutes(app)

const port = envNumber("TOKENPILOT_PORT", 4317)

export default { port, fetch: app.fetch }

if (require.main === module) {
  const server = createServer(async (req, res) => {
    try {
      const response = await app.fetch(toRequest(req))
      res.writeHead(response.status, Object.fromEntries(response.headers.entries()))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) {
      res.statusCode = 500
      res.end(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown server error" }))
    }
  })

  server.listen(port, () => console.log(`TokenPilot API running on http://localhost:${port}`))
}

function toRequest(req: IncomingMessage): Request {
  const host = req.headers.host ?? `localhost:${port}`
  const url = new URL(req.url ?? "/", `http://${host}`)
  const method = req.method ?? "GET"
  const headers = new Headers()

  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) for (const item of value) headers.append(key, item)
    else if (value !== undefined) headers.set(key, value)
  }

  const body = method === "GET" || method === "HEAD" ? undefined : (Readable.toWeb(req) as ReadableStream<Uint8Array>)
  return new Request(url, { method, headers, body, duplex: "half" } as RequestInit & { duplex: "half" })
}
