import { z } from "zod"
import { defaultProviders } from "./defaults"

const providerFormats = ["ollama-chat", "openai-responses", "anthropic-messages", "openai-chat-completions"] as const
const providers = ["ollama", "openai", "anthropic", "amd", "openai-compatible", "none"] as const

export const configSchema = z.object({
  mode: z.enum(["safe", "balanced", "aggressive"]),
  projectRoot: z.string(),
  ignoredDirs: z.array(z.string()),
  maxSelectedFiles: z.number().int().positive(),
  maxBriefTokens: z.number().int().positive(),
  memory: z.object({
    provider: z.enum(["local-json", "sqlite", "vibeforge"]),
    enabled: z.boolean(),
    writeAfterTask: z.boolean(),
  }),
  localModel: z.object({
    enabled: z.boolean(),
    provider: z.enum(["ollama", "none"]),
    model: z.string().optional(),
    baseUrl: z.string().optional(),
  }),
  remoteModel: z.object({
    enabled: z.boolean(),
    provider: z.enum(["openai", "anthropic", "amd", "openai-compatible", "none"]),
    model: z.string().optional(),
    baseUrl: z.string().optional(),
    apiKeyEnv: z.string().optional(),
  }),
  providers: z.object({
    defaultProvider: z.enum(providers),
    ollama: providerSchema("ollama-chat"),
    openai: providerSchema("openai-responses"),
    anthropic: providerSchema("anthropic-messages"),
    amd: providerSchema("openai-chat-completions"),
    openaiCompatible: providerSchema("openai-chat-completions"),
  }).default(defaultProviders()),
  privacy: z.object({ allowRemoteRepoContext: z.boolean(), allowTelemetry: z.boolean() }),
})

function providerSchema(apiFormat: (typeof providerFormats)[number]) {
  return z.object({
    enabled: z.boolean(),
    provider: z.enum(providers),
    model: z.string(),
    baseUrl: z.string(),
    apiKeyEnv: z.string().optional(),
    apiFormat: z.enum(providerFormats).default(apiFormat),
  })
}
