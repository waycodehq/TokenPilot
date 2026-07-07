export default function RunDetailPage({ params }: { params: { id: string } }) {
  return (
    <main>
      <h1>Run Detail</h1>
      <p>Run {params.id} — coming soon</p>
    </main>
  )
}
