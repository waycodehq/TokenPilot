import type { Metadata } from "next"
import Link from "next/link"
import "./globals.css"

export const metadata: Metadata = {
  title: "TokenPilot Dashboard",
  description: "Local-first routing and planning layer for AI coding agents",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <header className="topbar">
            <Link className="brand" href="/">
              TokenPilot
            </Link>
            <nav className="nav">
              <Link href="/runs">Runs</Link>
              <Link href="/memory">Memory</Link>
              <Link href="/rules">Rules</Link>
              <Link href="/providers">Providers</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  )
}
