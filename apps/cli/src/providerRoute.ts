import type { PreparedBrief, TokenPilotConfig } from "@waycode/tokenpilot-core"
import {
  callProvider,
  getProviderConfig,
  type ProviderResult,
} from "@waycode/tokenpilot-providers"
import { printKV } from "./ui"
import { routeFromPlan } from "./reports"

export interface RoutedProviderCall {
  kind: "local" | "remote"
  result?: ProviderResult
  error?: string
}

export async function callRoutedProvider(config: TokenPilotConfig, brief: PreparedBrief): Promise<RoutedProviderCall | null> {
  const route = routeFromPlan(brief.implementationPlan)

  if (route.includes("local_model_plan") && config.localModel.provider !== "none") {
    return callConfiguredProvider("local", getProviderConfig(config, config.localModel.provider), brief)
  }

  if (route.includes("remote_escalation") && config.remoteModel.provider !== "none") {
    if (!config.privacy.allowRemoteRepoContext) {
      return { kind: "remote", error: "Remote route selected, but privacy.allowRemoteRepoContext is false." }
    }
    return callConfiguredProvider("remote", getProviderConfig(config, config.remoteModel.provider), brief)
  }

  return null
}

export function printProviderCall(providerCall: RoutedProviderCall) {
  if (providerCall.result) {
    printKV("Provider call", `${providerCall.kind}: ${providerCall.result.provider} ${providerCall.result.model}`)
    if (providerCall.result.text) {
      console.log("")
      console.log(providerCall.result.text.slice(0, 1200))
      console.log("")
    }
    return
  }

  printKV("Provider call", `${providerCall.kind}: ${providerCall.error ?? "not called"}`)
}

async function callConfiguredProvider(
  kind: "local" | "remote",
  provider: ReturnType<typeof getProviderConfig>,
  brief: PreparedBrief,
): Promise<RoutedProviderCall> {
  try {
    const result = await callProvider(provider, {
      messages: [
        {
          role: "system",
          content: "You are TokenPilot's routed planning model. Return a concise implementation plan based only on the supplied brief.",
        },
        {
          role: "user",
          content: [
            brief.summary,
            "",
            "Relevant files:",
            ...brief.relevantFiles.map((file) => `- ${file.filePath}: ${file.reason}`),
            "",
            "Plan:",
            ...brief.implementationPlan.map((step) => `- ${step}`),
          ].join("\n"),
        },
      ],
      maxTokens: 512,
    })
    return { kind, result }
  } catch (error) {
    return { kind, error: error instanceof Error ? error.message : String(error) }
  }
}
