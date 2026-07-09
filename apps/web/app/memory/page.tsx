import { getMemory } from "../data"

export default async function MemoryPage() {
  const items = await getMemory()

  return (
    <main>
      <h1 className="page-title">Memory</h1>
      <p className="muted">Facts and task summaries saved locally.</p>
      <div className="list">
        {items.length === 0 ? (
          <div className="row">No memory items yet.</div>
        ) : (
          items.map((item) => (
            <div className="row" key={item.id}>
              <div className="row-title">{item.title}</div>
              <div className="meta">
                {item.type} · {item.tags.join(", ") || "untagged"}
              </div>
              <p>{item.summary}</p>
              <div className="chips">
                {item.evidencePaths.slice(0, 4).map((path) => (
                  <span className="chip" key={path}>
                    {path}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  )
}
