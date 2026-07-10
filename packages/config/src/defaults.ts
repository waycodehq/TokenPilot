import type { TokenPilotConfig, TokenPilotMode } from "@waycode/tokenpilot-core"

const fireworksModel = "accounts/fireworks/models/glm-5p1"

export function defaultConfig(projectRoot = "."): TokenPilotConfig {
  return {
    mode: "balanced",
    projectRoot,
    ignoredDirs: ["node_modules", ".next", "dist", "build", ".git", "coverage"],
    maxSelectedFiles: 8,
    maxBriefTokens: 1800,
    memory: { provider: "local-json", enabled: true, writeAfterTask: true },
    localModel: { enabled: false, provider: "ollama", model: "gemma4", baseUrl: "http://localhost:11434" },
    remoteModel: {
      enabled: false,
      provider: "amd",
      model: fireworksModel,
      baseUrl: "https://api.fireworks.ai/inference/v1",
      apiKeyEnv: "FIREWORKS_API_KEY",
    },
    providers: defaultProviders(),
    privacy: { allowRemoteRepoContext: false, allowTelemetry: false },
  }
}

export function defaultProviders(): TokenPilotConfig["providers"] {
  return {
    defaultProvider: "ollama",
    ollama: { enabled: true, provider: "ollama", model: "gemma4", baseUrl: "http://localhost:11434", apiFormat: "ollama-chat" },
    openai: { enabled: false, provider: "openai", model: "gpt-4.1-mini", baseUrl: "https://api.openai.com/v1", apiKeyEnv: "OPENAI_API_KEY", apiFormat: "openai-responses" },
    anthropic: { enabled: false, provider: "anthropic", model: "claude-sonnet-4-5", baseUrl: "https://api.anthropic.com/v1", apiKeyEnv: "ANTHROPIC_API_KEY", apiFormat: "anthropic-messages" },
    amd: { enabled: false, provider: "amd", model: fireworksModel, baseUrl: "https://api.fireworks.ai/inference/v1", apiKeyEnv: "FIREWORKS_API_KEY", apiFormat: "openai-chat-completions" },
    openaiCompatible: { enabled: false, provider: "openai-compatible", model: "gemma4", baseUrl: "http://localhost:8000/v1", apiKeyEnv: "OPENAI_COMPATIBLE_API_KEY", apiFormat: "openai-chat-completions" },
  }
}

export function applyModeDefaults(config: TokenPilotConfig): TokenPilotConfig {
  return { ...config, ...modeDefaults(config.mode) }
}

export function modeDefaults(mode: TokenPilotMode) {
  if (mode === "safe") return { maxSelectedFiles: 12, maxBriefTokens: 2500 }
  if (mode === "aggressive") return { maxSelectedFiles: 5, maxBriefTokens: 1200 }
  return { maxSelectedFiles: 8, maxBriefTokens: 1800 }
}
