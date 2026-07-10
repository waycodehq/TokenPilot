import type { ModelProvider } from "@waycode/tokenpilot-core"

export interface ProviderMessage {
  role: "system" | "user" | "assistant"
  content: string
}

export interface ProviderRequest {
  prompt?: string
  messages?: ProviderMessage[]
  maxTokens?: number
}

export interface ProviderResult {
  provider: ModelProvider
  model: string
  text: string
  route: string[]
  raw?: unknown
}

export interface ProviderStatus {
  provider: ModelProvider
  enabled: boolean
  configured: boolean
  model: string
  baseUrl: string
  apiKeyEnv?: string
  apiFormat?: string
  reason: string
}

export interface ProviderCallOptions {
  fetchImpl?: typeof fetch
  env?: Record<string, string | undefined>
}
