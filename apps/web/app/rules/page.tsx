import { getRules } from "../data"

export default function RulesPage() {
  const config = getRules()

  return (
    <main>
      <h1 className="page-title">Rules</h1>
      <p className="muted">Active local routing and privacy settings.</p>
      <section className="grid">
        <div className="card">
          <h2>Mode</h2>
          <p>{config.mode}</p>
        </div>
        <div className="card">
          <h2>Selected files</h2>
          <p>{config.maxSelectedFiles}</p>
        </div>
        <div className="card">
          <h2>Remote repo context</h2>
          <p>{config.privacy.allowRemoteRepoContext ? "Allowed" : "Blocked"}</p>
        </div>
      </section>
      <pre>{JSON.stringify(config, null, 2)}</pre>
    </main>
  )
}
