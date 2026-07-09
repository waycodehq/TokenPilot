import { getProviders } from "../data"

export default function ProvidersPage() {
  const providers = getProviders()

  return (
    <main>
      <h1 className="page-title">Providers</h1>
      <p className="muted">Local and remote providers stay disabled or dry-run until explicitly configured.</p>
      <section className="grid">
        {providers.map((provider) => (
          <div className="card" key={provider.provider}>
            <h2>{provider.provider}</h2>
            <p>{provider.enabled ? "Enabled" : "Disabled"}</p>
            <div className="meta">{provider.configured ? "configured" : "needs setup"}</div>
            <div className="chips">
              <span className="chip">{provider.model}</span>
              <span className="chip">{provider.apiFormat}</span>
            </div>
            <p className="muted">{provider.reason}</p>
          </div>
        ))}
      </section>
    </main>
  )
}
