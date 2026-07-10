import type { RunReport } from "@waycode/tokenpilot-core"
import { RouteChips } from "./overviewSections"

export function RecentRuns({ runs }: { runs: RunReport[] }) {
  if (runs.length === 0) return null
  return (
    <section className="card section-gap">
      <h2>Recent runs</h2>
      <table className="runs-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Route</th>
            <th className="number-cell">Saved</th>
          </tr>
        </thead>
        <tbody>
          {runs.slice(0, 5).map((run) => (
            <tr key={run.runId}>
              <td className="truncate-cell">{run.task}</td>
              <td><RouteChips route={run.route} small /></td>
              <td className="number-cell">{run.paidTokensAvoidedEstimated?.toLocaleString() ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
