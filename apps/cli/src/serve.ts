import { existsSync } from "node:fs"
import { spawn, type ChildProcess } from "node:child_process"
import { dirname, join } from "node:path"
import { createRequire } from "node:module"
import { envNumber } from "@waycode/tokenpilot-config"

const requireFromCli = createRequire(__filename)

export function startServe(root: string) {
  const apiPort = envNumber("TOKENPILOT_PORT", 4317)
  const dashboardPort = envNumber("TOKENPILOT_DASHBOARD_PORT", 3000)
  const apiEntry = resolveApiEntry(root)
  const webRoot = resolveWebRoot(root)

  if (!existsSync(apiEntry)) {
    console.error("API build not found. Run pnpm build before tokenpilot serve.")
    process.exitCode = 1
    return
  }

  const env = {
    ...process.env,
    TOKENPILOT_PROJECT_ROOT: root,
    TOKENPILOT_PORT: String(apiPort),
    TOKENPILOT_DASHBOARD_PORT: String(dashboardPort),
  }
  const children: ChildProcess[] = [
    spawn(process.execPath, [apiEntry], { cwd: root, env, stdio: "inherit" }),
    spawn("pnpm", ["exec", "next", "start", "-p", String(dashboardPort)], { cwd: webRoot, env, stdio: "inherit" }),
  ]

  console.log(`TokenPilot API: http://localhost:${apiPort}`)
  console.log(`TokenPilot Dashboard: http://localhost:${dashboardPort}`)

  const stop = () => {
    for (const child of children) child.kill("SIGTERM")
  }

  for (const child of children) {
    child.on("exit", (code) => {
      if (code && code !== 0) {
        stop()
        process.exitCode = code
      }
    })
  }

  process.on("SIGINT", stop)
  process.on("SIGTERM", stop)
}

function resolveApiEntry(projectRoot: string): string {
  const sourcePath = join(projectRoot, "apps/api/dist/server.js")
  if (existsSync(sourcePath)) return sourcePath

  return join(dirname(requireFromCli.resolve("@waycode/tokenpilot-api/package.json")), "dist/server.js")
}

function resolveWebRoot(projectRoot: string): string {
  const sourcePath = join(projectRoot, "apps/web")
  if (existsSync(join(sourcePath, "package.json"))) return sourcePath

  return dirname(requireFromCli.resolve("@waycode/tokenpilot-web/package.json"))
}
