import { getDashboardData } from "./data"
import { Hero, LatestRun, ModeStackCards, ProvidersCard, StatGrid } from "./overviewSections"
import { RecentRuns } from "./recentRuns"

export default async function OverviewPage() {
  const data = await getDashboardData()

  return (
    <main>
      <Hero config={data.config} stack={data.scan.detectedStack} />
      <StatGrid
        saved={data.totalTokensSaved}
        avoided={data.totalRemoteAvoided}
        files={data.scan.filesScanned}
        memory={data.memory.length}
      />
      <ModeStackCards config={data.config} scan={data.scan} answer={data.stackAnswer} />
      <ProvidersCard providers={data.providers} />
      <LatestRun run={data.runs[0]} />
      <RecentRuns runs={data.runs} />
    </main>
  )
}
