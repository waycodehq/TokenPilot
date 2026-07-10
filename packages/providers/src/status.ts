import type { ModelProvider, ModelProviderConfig, TokenPilotConfig } from "@waycode/tokenpilot-core"
import type { ProviderStatus } from "./types"

export function getProviderConfig(config: TokenPilotConfig, provider: ModelProvider): ModelProviderConfig {
  if (provider === "ollama") return config.providers.ollama
  if (provider === "openai") return config.providers.openai
  if (provider === "anthropic") return config.providers.anthropic
  if (provider === "amd") return config.providers.amd
  if (provider === "openai-compatible") return config.providers.openaiCompatible
  return { enabled: false, provider: "none", model: "none", baseUrl: "", apiFormat: "openai-chat-completions" }
}

export function listProviderStatus(config: TokenPilotConfig, env = process.env): ProviderStatus[] {
  return (["ollama", "openai", "anthropic", "amd", "openai-compatible"] as ModelProvider[]).map((provider) =>
    providerStatus(getProviderConfig(config, provider), env),
  )
}

export function providerStatus(provider: ModelProviderConfig, env = process.env): ProviderStatus {
  const keyEnvIssue = provider.apiKeyEnv ? validateApiKeyEnvName(provider.apiKeyEnv) : null
  const hasKey = provider.apiKeyEnv ? Boolean(env[provider.apiKeyEnv]) : true
  const configured = Boolean(provider.baseUrl && provider.model && hasKey && !keyEnvIssue)
  return {
    provider: provider.provider,
    enabled: provider.enabled,
    configured,
    model: provider.model,
    baseUrl: provider.baseUrl,
    apiKeyEnv: provider.apiKeyEnv,
    apiFormat: provider.apiFormat,
    reason: configured
      ? "Ready to call when enabled"
      : keyEnvIssue
        ? keyEnvIssue
        : provider.apiKeyEnv && !hasKey
          ? `Missing ${provider.apiKeyEnv}`
          : "Missing model or base URL",
  }
}

export function validateApiKeyEnvName(name: string): string | null {
  if (name.startsWith("fw_") || name.startsWith("sk-")) {
    return "apiKeyEnv must be an environment variable name, not the API key value"
  }
  return null
}
