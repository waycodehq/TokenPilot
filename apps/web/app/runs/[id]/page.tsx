import { getRun } from "../../data"

const ROUTE_COLORS: Record<string, string> = {
  memory_lookup: "#3b82f6",
  local_scan: "#22c55e",
  rule_answer: "#eab308",
  local_model_plan: "#06b6d4",
  context_compression: "#a855f7",
  remote_escalation: "#ef4444",
  agent_brief: "#6b7280",
}

const ROUTE_LABELS: Record<string, string> = {
  memory_lookup: "Memory",
  local_scan: "Scan",
  rule_answer: "Rule",
  local_model_plan: "Local Model",
  context_compression: "Compress",
  remote_escalation: "Remote",
  agent_brief: "Brief",
}

export default async function RunDetailPage({ params }: { params: { id: string } }) {
  const run = await getRun(params.id)

  if (!run) {
    return (
      <main>
        <h1 className="page-title">Run not found</h1>
      </main>
    )
  }

  return (
    <main>
      <h1 className="page-title">{run.task}</h1>
      <p className="muted">
        {new Date(run.createdAt).toLocaleString()} &middot; mode: {run.mode}
      </p>

      <section className="grid" style={{ marginTop: "1.5rem" }}>
        <div className="card">
          <h2>Route</h2>
          <div className="route">
            {run.route.map((step) => (
              <span
                key={step}
                className="route-chip"
                style={{ backgroundColor: ROUTE_COLORS[step] ?? "#6b7280" }}
              >
                {ROUTE_LABELS[step] ?? step}
              </span>
            ))}
          </div>
          {run.routeReason && (
            <p style={{ fontSize: "0.8rem", color: "#888", marginTop: "0.5rem" }}>{run.routeReason}</p>
          )}
        </div>
        <div className="card">
          <h2>Files</h2>
          <p>
            {run.filesScanned} scanned &middot; {run.filesSelected} selected
          </p>
        </div>
        <div className="card">
          <h2>Token savings</h2>
          <p>
            <strong>{run.paidTokensAvoidedEstimated?.toLocaleString() ?? 0}</strong> tokens avoided
          </p>
          <p style={{ fontSize: "0.85rem", color: "#888" }}>
            {run.savingPercentEstimated}% estimated reduction
          </p>
        </div>
        <div className="card">
          <h2>Model calls</h2>
          <p>Local: {run.localModelCalls ?? 0}</p>
          <p>Remote: {run.remoteCalls ?? 0}</p>
          {run.paidTokensActual !== undefined && (
            <p style={{ fontSize: "0.85rem", color: "#888" }}>
              Actual paid: {run.paidTokensActual}
            </p>
          )}
        </div>
      </section>

      <section className="card" style={{ marginTop: "1.5rem" }}>
        <h2>Output</h2>
        <pre>{JSON.stringify(run.output, null, 2)}</pre>
      </section>
    </main>
  )
}
