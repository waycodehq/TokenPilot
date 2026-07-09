export type TokenPilotMode = "safe" | "balanced" | "aggressive"
export type ModelProvider = "ollama" | "openai" | "anthropic" | "amd" | "openai-compatible" | "none"

export interface ModelProviderConfig {
  enabled: boolean
  provider: ModelProvider
  model: string
  baseUrl: string
  apiKeyEnv?: string
  apiFormat?: "ollama-chat" | "openai-responses" | "anthropic-messages" | "openai-chat-completions"
}

export interface TokenPilotConfig {
  mode: TokenPilotMode
  projectRoot: string
  ignoredDirs: string[]
  maxSelectedFiles: number
  maxBriefTokens: number
  memory: { provider: "local-json" | "sqlite" | "vibeforge"; enabled: boolean; writeAfterTask: boolean }
  localModel: { enabled: boolean; provider: "ollama" | "none"; model?: string; baseUrl?: string }
  remoteModel: {
    enabled: boolean
    provider: "openai" | "anthropic" | "amd" | "openai-compatible" | "none"
    model?: string
    baseUrl?: string
    apiKeyEnv?: string
  }
  providers: {
    defaultProvider: ModelProvider
    ollama: ModelProviderConfig
    openai: ModelProviderConfig
    anthropic: ModelProviderConfig
    amd: ModelProviderConfig
    openaiCompatible: ModelProviderConfig
  }
  privacy: { allowRemoteRepoContext: boolean; allowTelemetry: boolean }
}
