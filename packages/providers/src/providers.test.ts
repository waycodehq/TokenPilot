import assert from "node:assert/strict"
import { test } from "node:test"
import type { TokenPilotConfig } from "@waycode/tokenpilot-core"
import { callProvider, listProviderStatus, testProvider } from "./index"

function testConfig(): TokenPilotConfig {
  return {
    mode: "balanced",
    projectRoot: ".",
    ignoredDirs: [],
    maxSelectedFiles: 8,
    maxBriefTokens: 1800,
    memory: {
      provider: "local-json",
      enabled: true,
      writeAfterTask: true,
    },
    localModel: {
      enabled: false,
      provider: "ollama",
      model: "gemma4",
      baseUrl: "http://localhost:11434",
    },
    remoteModel: {
      enabled: false,
      provider: "amd",
      model: "gemma4",
      baseUrl: "https://api.example-amd-ai.local/v1",
      apiKeyEnv: "AMD_AI_API_KEY",
    },
    providers: {
      defaultProvider: "ollama",
      ollama: {
        enabled: true,
        provider: "ollama",
        model: "gemma4",
        baseUrl: "http://localhost:11434",
        apiFormat: "ollama-chat",
      },
      openai: {
        enabled: false,
        provider: "openai",
        model: "gpt-4.1-mini",
        baseUrl: "https://api.openai.com/v1",
        apiKeyEnv: "OPENAI_API_KEY",
        apiFormat: "openai-responses",
      },
      anthropic: {
        enabled: false,
        provider: "anthropic",
        model: "claude-sonnet-4-5",
        baseUrl: "https://api.anthropic.com/v1",
        apiKeyEnv: "ANTHROPIC_API_KEY",
        apiFormat: "anthropic-messages",
      },
      amd: {
        enabled: false,
        provider: "amd",
        model: "gemma4",
        baseUrl: "https://api.example-amd-ai.local/v1",
        apiKeyEnv: "AMD_AI_API_KEY",
        apiFormat: "openai-chat-completions",
      },
      openaiCompatible: {
        enabled: false,
        provider: "openai-compatible",
        model: "gemma4",
        baseUrl: "http://localhost:8000/v1",
        apiKeyEnv: "OPENAI_COMPATIBLE_API_KEY",
        apiFormat: "openai-chat-completions",
      },
    },
    privacy: {
      allowRemoteRepoContext: false,
      allowTelemetry: false,
    },
  }
}

test("listProviderStatus reports configured local Ollama and missing remote keys", () => {
  const config = testConfig()
  const statuses = listProviderStatus(config, {})

  assert.equal(statuses.find((item) => item.provider === "ollama")?.configured, true)
  assert.equal(statuses.find((item) => item.provider === "openai")?.configured, false)
})

test("testProvider returns dry-run status without calling network", async () => {
  const config = testConfig()
  const result = await testProvider(config, "openai", { env: {} })

  assert.equal(result.status.provider, "openai")
  assert.equal(result.result, null)
})

test("provider status rejects pasted API keys in apiKeyEnv", async () => {
  const config = testConfig()
  config.providers.amd.apiKeyEnv = "fw_secret"

  const status = listProviderStatus(config, { fw_secret: "anything" }).find((item) => item.provider === "amd")

  assert.equal(status?.configured, false)
  assert.equal(status?.reason, "apiKeyEnv must be an environment variable name, not the API key value")
  await assert.rejects(() => callProvider({ ...config.providers.amd, enabled: true }, { prompt: "hello" }), /apiKeyEnv/)
})

test("callProvider supports OpenAI-compatible chat responses", async () => {
  const config = testConfig()
  const provider = {
    ...config.providers.amd,
    enabled: true,
  }
  const calls: string[] = []
  const result = await callProvider(
    provider,
    { prompt: "hello" },
    {
      env: { AMD_AI_API_KEY: "test" },
      fetchImpl: async (url, init) => {
        calls.push(String(url))
        assert.equal((init?.headers as Record<string, string>).authorization, "Bearer test")
        return new Response(JSON.stringify({ choices: [{ message: { content: "tokenpilot-ok" } }] }), { status: 200 })
      },
    },
  )

  assert.equal(calls[0].endsWith("/chat/completions"), true)
  assert.equal(result.text, "tokenpilot-ok")
})
