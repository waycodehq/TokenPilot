import { answerProjectQuestion, scanRepo, type RunReport } from "@waycode/tokenpilot-core"
import { currentProjectRoot, initConfig, loadConfig } from "@waycode/tokenpilot-config"
import { LocalJsonMemory, memoryPath, RunStore, runsPath } from "@waycode/tokenpilot-memory"
import { listProviderStatus } from "@waycode/tokenpilot-providers"

export async function getDashboardData() {
  const root = projectRoot()
  const config = loadConfig(root)
  const scan = scanRepo({ projectRoot: config.projectRoot, ignoredDirs: config.ignoredDirs })
  const runs = await new RunStore(runsPath(root)).list()
  const memory = await new LocalJsonMemory(memoryPath(root)).list()
  const stackAnswer = answerProjectQuestion({ question: "what stack is used?", config })
  const providers = listProviderStatus(config)

  const totalTokensSaved = runs.reduce((sum, r) => sum + (r.paidTokensAvoidedEstimated ?? 0), 0)
  const totalLocalCalls = runs.reduce((sum, r) => sum + (r.localModelCalls ?? 0), 0)
  const totalRemoteAvoided = runs.filter((r) => !r.route.includes("remote_escalation") && r.route.length > 1).length

  return {
    config,
    scan,
    runs,
    memory,
    stackAnswer,
    providers,
    totalTokensSaved,
    totalLocalCalls,
    totalRemoteAvoided,
  }
}

export async function getRuns(): Promise<RunReport[]> {
  return new RunStore(runsPath(projectRoot())).list()
}

export async function getRun(id: string): Promise<RunReport | undefined> {
  return new RunStore(runsPath(projectRoot())).get(id)
}

export async function getMemory() {
  return new LocalJsonMemory(memoryPath(projectRoot())).list()
}

export function getRules() {
  return loadConfig(projectRoot())
}

export function getProviders() {
  return listProviderStatus(loadConfig(projectRoot()))
}

export function ensureConfig() {
  return initConfig(projectRoot())
}

export function projectRoot(): string {
  return currentProjectRoot()
}
