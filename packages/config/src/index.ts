import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import type { TokenPilotConfig, TokenPilotMode } from "@waycode/tokenpilot-core"
import { applyModeDefaults, defaultConfig, defaultProviders, modeDefaults } from "./defaults"
import { configSchema } from "./schema"

export { defaultConfig, defaultProviders }

export function currentProjectRoot(): string {
  return process.env.TOKENPILOT_PROJECT_ROOT || process.cwd()
}

export function envNumber(name: string, fallback: number): number {
  const value = process.env[name]
  if (!value) return fallback

  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function configPath(projectRoot = "."): string {
  return join(resolve(projectRoot), ".tokenpilot", "config.json")
}

export function loadConfig(projectRoot = "."): TokenPilotConfig {
  const path = configPath(projectRoot)
  if (!existsSync(path)) return defaultConfig(resolve(projectRoot))

  const raw = migrateConfig(JSON.parse(readFileSync(path, "utf8")))
  const parsed = configSchema.parse(raw)
  return applyModeDefaults({ ...parsed, projectRoot: resolve(projectRoot, parsed.projectRoot) })
}

export function initConfig(projectRoot = ".", mode?: TokenPilotMode): TokenPilotConfig {
  const path = configPath(projectRoot)
  const config = applyModeDefaults({ ...defaultConfig("."), ...(mode ? { mode } : {}) })

  mkdirSync(dirname(path), { recursive: true })
  if (!existsSync(path)) {
    writeFileSync(path, `${JSON.stringify(config, null, 2)}\n`)
  } else if (mode) {
    const existing = JSON.parse(readFileSync(path, "utf8"))
    existing.mode = mode
    Object.assign(existing, modeDefaults(mode))
    writeFileSync(path, `${JSON.stringify(existing, null, 2)}\n`)
  }

  return loadConfig(projectRoot)
}

function migrateConfig(raw: any): unknown {
  if (raw?.remoteModel?.provider === "fireworks") {
    raw.remoteModel.provider = "openai-compatible"
    raw.remoteModel.apiKeyEnv = raw.remoteModel.apiKeyEnv || "FIREWORKS_API_KEY"
  }
  return raw
}
