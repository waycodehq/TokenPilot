import Link from "next/link"
import { getRuns } from "../data"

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

export default async function RunsPage() {
  const runs = await getRuns()

  return (
    <main>
      <h1 className="page-title">Runs</h1>
      <p className="muted">Local reports written by CLI/API activity.</p>
      <div className="list">
        {runs.length === 0 ? (
          <div className="row">No runs yet.</div>
        ) : (
          runs.map((run) => (
            <Link className="row" href={`/runs/${run.runId}`} key={run.runId}>
              <div className="row-title">{run.task}</div>
              <div className="meta">
                {run.filesScanned} scanned &middot; {run.filesSelected} selected &middot;{" "}
                {new Date(run.createdAt).toLocaleString()}
              </div>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.5rem" }}>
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
                {run.mode && (
                  <span
                    style={{
                      fontSize: "0.7rem",
                      color: "#888",
                      border: "1px solid #dbe1e6",
                      borderRadius: 4,
                      padding: "1px 6px",
                    }}
                  >
                    {run.mode}
                  </span>
                )}
              </div>
              {run.paidTokensAvoidedEstimated > 0 && (
                <div className="meta" style={{ marginTop: "0.25rem" }}>
                  Saved: {run.paidTokensAvoidedEstimated.toLocaleString()} tokens
                </div>
              )}
            </Link>
          ))
        )}
      </div>
    </main>
  )
}
