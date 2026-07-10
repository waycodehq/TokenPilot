import type { ModelProviderConfig } from "@waycode/tokenpilot-core"
import type { ProviderRequest, ProviderResult } from "./types"
import { authHeaders, extractOpenAIResponsesText, messagesFromRequest, parseJson, trimSlash } from "./http"

export async function callOllama(provider: ModelProviderConfig, request: ProviderRequest, fetchImpl: typeof fetch): Promise<ProviderResult> {
  const response = await fetchImpl(`${trimSlash(provider.baseUrl)}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model: provider.model, messages: messagesFromRequest(request), stream: false }),
  })
  const json = await parseJson(response)
  return { provider: provider.provider, model: provider.model, text: json.message?.content ?? "", route: ["provider", "ollama", "local_model"], raw: json }
}

export async function callOpenAIResponses(
  provider: ModelProviderConfig,
  request: ProviderRequest,
  fetchImpl: typeof fetch,
  apiKey?: string,
): Promise<ProviderResult> {
  const response = await fetchImpl(`${trimSlash(provider.baseUrl)}/responses`, {
    method: "POST",
    headers: authHeaders(apiKey),
    body: JSON.stringify({
      model: provider.model,
      input: request.prompt ?? messagesFromRequest(request).map((message) => `${message.role}: ${message.content}`).join("\n"),
      max_output_tokens: request.maxTokens ?? 512,
    }),
  })
  const json = await parseJson(response)
  return { provider: provider.provider, model: provider.model, text: json.output_text ?? extractOpenAIResponsesText(json), route: ["provider", "openai", "responses_api"], raw: json }
}

export async function callAnthropicMessages(
  provider: ModelProviderConfig,
  request: ProviderRequest,
  fetchImpl: typeof fetch,
  apiKey?: string,
): Promise<ProviderResult> {
  const response = await fetchImpl(`${trimSlash(provider.baseUrl)}/messages`, {
    method: "POST",
    headers: { ...authHeaders(undefined), "x-api-key": apiKey ?? "", "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: provider.model,
      max_tokens: request.maxTokens ?? 512,
      messages: messagesFromRequest(request).filter((message) => message.role !== "system"),
    }),
  })
  const json = await parseJson(response)
  return { provider: provider.provider, model: provider.model, text: json.content?.filter((item: any) => item.type === "text").map((item: any) => item.text).join("") ?? "", route: ["provider", "anthropic", "messages_api"], raw: json }
}

export async function callOpenAIChat(
  provider: ModelProviderConfig,
  request: ProviderRequest,
  fetchImpl: typeof fetch,
  apiKey?: string,
): Promise<ProviderResult> {
  const response = await fetchImpl(`${trimSlash(provider.baseUrl)}/chat/completions`, {
    method: "POST",
    headers: authHeaders(apiKey),
    body: JSON.stringify({ model: provider.model, messages: messagesFromRequest(request), max_tokens: request.maxTokens ?? 512 }),
  })
  const json = await parseJson(response)
  return { provider: provider.provider, model: provider.model, text: json.choices?.[0]?.message?.content ?? "", route: ["provider", provider.provider, "openai_compatible_chat"], raw: json }
}
