import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "TokenPilot Dashboard",
  description: "Local-first routing and planning layer for AI coding agents",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
