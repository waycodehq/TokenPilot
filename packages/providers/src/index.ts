import type { ModelProvider, ModelProviderConfig, TokenPilotConfig } from "@waycode/tokenpilot-core"
import { callAnthropicMessages, callOllama, callOpenAIChat, callOpenAIResponses } from "./adapters"
import { getProviderConfig, providerStatus, validateApiKeyEnvName } from "./status"
import type { ProviderCallOptions, ProviderRequest, ProviderResult } from "./types"

export * from "./status"
export * from "./types"

export async function callProvider(
  provider: ModelProviderConfig,
  request: ProviderRequest,
  options: ProviderCallOptions = {},
): Promise<ProviderResult> {
  if (!provider.enabled) throw new Error(`${provider.provider} provider is disabled`)

  const fetchImpl = options.fetchImpl ?? fetch
  const env = options.env ?? process.env
  const apiKey = provider.apiKeyEnv ? env[provider.apiKeyEnv] : undefined
  const keyEnvIssue = provider.apiKeyEnv ? validateApiKeyEnvName(provider.apiKeyEnv) : null

  if (keyEnvIssue) throw new Error(keyEnvIssue)
  if (provider.apiKeyEnv && !apiKey) throw new Error(`Missing API key environment variable: ${provider.apiKeyEnv}`)

  if (provider.apiFormat === "ollama-chat") return callOllama(provider, request, fetchImpl)
  if (provider.apiFormat === "openai-responses") return callOpenAIResponses(provider, request, fetchImpl, apiKey)
  if (provider.apiFormat === "anthropic-messages") return callAnthropicMessages(provider, request, fetchImpl, apiKey)
  return callOpenAIChat(provider, request, fetchImpl, apiKey)
}

export async function testProvider(
  config: TokenPilotConfig,
  providerName: ModelProvider,
  options: ProviderCallOptions & { live?: boolean } = {},
) {
  const provider = getProviderConfig(config, providerName)
  const status = providerStatus(provider, options.env ?? process.env)
  if (!options.live) return { status, result: null }

  const result = await callProvider(provider, { prompt: "Reply with exactly: tokenpilot-ok", maxTokens: 32 }, options)
  return { status, result }
}
