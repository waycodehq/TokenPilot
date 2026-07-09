import type { ProviderMessage, ProviderRequest } from "./types"

export function messagesFromRequest(request: ProviderRequest): ProviderMessage[] {
  return request.messages ?? [{ role: "user", content: request.prompt ?? "" }]
}

export function authHeaders(apiKey?: string): Record<string, string> {
  return {
    "content-type": "application/json",
    ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
  }
}

export async function parseJson(response: Response): Promise<any> {
  const text = await response.text()
  const json = text ? JSON.parse(text) : {}
  if (!response.ok) {
    throw new Error(json.error?.message ?? json.error ?? `Provider request failed with ${response.status}`)
  }
  return json
}

export function trimSlash(value: string): string {
  return value.replace(/\/$/, "")
}

export function extractOpenAIResponsesText(json: any): string {
  return (
    json.output
      ?.flatMap((item: any) => item.content ?? [])
      .filter((item: any) => item.type === "output_text" || item.type === "text")
      .map((item: any) => item.text)
      .join("") ?? ""
  )
}
