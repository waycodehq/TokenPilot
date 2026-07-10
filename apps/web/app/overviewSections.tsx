import type { ProviderStatus } from "@waycode/tokenpilot-providers"
import type { RunReport, ScanResult, TokenPilotConfig } from "@waycode/tokenpilot-core"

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

export function RouteChips({ route, small = false }: { route: string[]; small?: boolean }) {
  return (
    <div className="route">
      {route.map((step) => (
        <span key={step} className={small ? "route-chip route-chip-small" : "route-chip"} style={{ backgroundColor: ROUTE_COLORS[step] ?? "#6b7280" }}>
          {ROUTE_LABELS[step] ?? step}
        </span>
      ))}
    </div>
  )
}

export function Hero({ config, stack }: { config: TokenPilotConfig; stack: string[] }) {
  return (
    <section className="hero">
      <div>
        <h1 className="page-title">TokenPilot</h1>
        <p className="hero-copy">Local-first routing layer for AI coding agents. Current mode: <strong>{config.mode}</strong></p>
        <div className="chips">{stack.map((item) => <span className="chip" key={item}>{item}</span>)}</div>
      </div>
      <div className="card quick-card">
        <h2>Quick start</h2>
        <div className="command">tokenpilot prepare "add rate limiting to login"</div>
      </div>
    </section>
  )
}

export function StatGrid({ saved, avoided, files, memory }: { saved: number; avoided: number; files: number; memory: number }) {
  const stats = [
    ["Local Answers", avoided, "Remote calls avoided"],
    ["Tokens Saved", saved.toLocaleString(), "Estimated - all runs"],
    ["Files Scanned", files, "Local file index"],
    ["Memory", memory, "Persisted facts"],
  ]
  return (
    <section className="grid section-gap">
      {stats.map(([title, value, label]) => (
        <div className="card highlight-card" key={title}>
          <h2>{title}</h2>
          <div className="stat">{value}</div>
          <div className="stat-label">{label}</div>
        </div>
      ))}
    </section>
  )
}

export function ModeStackCards({ config, scan, answer }: { config: TokenPilotConfig; scan: ScanResult; answer: { answer: string; route: string[] } }) {
  return (
    <section className="grid section-gap">
      <div className="card">
        <h2>Routing mode</h2>
        <div className="mode-badge">{config.mode}</div>
        <div className="kv-list">
          <span>Local model <strong>{config.localModel.enabled ? "enabled" : "disabled"}</strong></span>
          <span>Remote model <strong>{config.remoteModel.enabled ? "enabled" : "disabled"}</strong></span>
          <span>Max files <strong>{config.maxSelectedFiles}</strong></span>
        </div>
      </div>
      <div className="card">
        <h2>Detected stack</h2>
        <p>{scan.detectedStack.join(", ") || "No stack detected yet. Run tokenpilot scan."}</p>
        <ul className="file-list">{scan.importantFiles.slice(0, 6).map((f) => <li key={f.filePath}>{f.filePath}</li>)}</ul>
      </div>
      <div className="card">
        <h2>Local answer</h2>
        <p><strong>Q:</strong> What stack is used?</p>
        <p>{answer.answer}</p>
        <RouteChips route={answer.route} />
      </div>
    </section>
  )
}

export function ProvidersCard({ providers }: { providers: ProviderStatus[] }) {
  return (
    <section className="card section-gap">
      <h2>Providers</h2>
      <div className="provider-list">
        {providers.map((p) => (
          <div key={p.provider} className="provider-chip">
            <span className={p.enabled && p.configured ? "status-dot status-ok" : "status-dot"} />
            {p.provider}
          </div>
        ))}
      </div>
    </section>
  )
}

export function LatestRun({ run }: { run?: RunReport }) {
  if (!run) return null
  return (
    <section className="card section-gap">
      <h2>Latest run</h2>
      <p className="muted">{run.task}</p>
      <RouteChips route={run.route} />
      {run.routeReason && <p className="muted">{run.routeReason}</p>}
      <p>Saved: <strong>{run.paidTokensAvoidedEstimated?.toLocaleString() ?? 0}</strong> tokens</p>
    </section>
  )
}
