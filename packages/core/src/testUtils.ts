import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

export function createFixture() {
  const root = join(tmpdir(), `tokenpilot-core-${Date.now()}-${Math.random().toString(16).slice(2)}`)
  mkdirSync(join(root, "app/api/auth/login"), { recursive: true })
  mkdirSync(join(root, "apps/mcp/src"), { recursive: true })
  mkdirSync(join(root, "apps/api/src"), { recursive: true })
  mkdirSync(join(root, "apps/web/app"), { recursive: true })
  mkdirSync(join(root, "lib"), { recursive: true })
  mkdirSync(join(root, "node_modules/ignored"), { recursive: true })

  writeFileSync(join(root, "package.json"), JSON.stringify({ devDependencies: { typescript: "5.5.0" } }))
  writeFileSync(join(root, "apps/web/package.json"), JSON.stringify({ dependencies: { next: "14.2.0", react: "18.3.0", zod: "3.23.8" } }))
  writeFileSync(join(root, "apps/api/package.json"), JSON.stringify({ dependencies: { hono: "4.6.0" } }))
  writeFileSync(join(root, "apps/mcp/package.json"), JSON.stringify({ dependencies: { "@modelcontextprotocol/sdk": "0.5.0" } }))
  writeFileSync(join(root, "app/api/auth/login/route.ts"), "export async function POST() { return Response.json({ ok: true }) }\n")
  writeFileSync(join(root, "apps/mcp/src/server.ts"), "export const server = 'mcp'\n")
  writeFileSync(join(root, "apps/api/src/server.ts"), "export const app = 'api'\n")
  writeFileSync(join(root, "lib/db.ts"), "export const db = {}\n")
  writeFileSync(join(root, "node_modules/ignored/file.ts"), "export const ignored = true\n")

  return { root, cleanup: () => rmSync(root, { recursive: true, force: true }) }
}
