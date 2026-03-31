import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'WorkFair — Team Equity Platform',
  description: 'Peer-confirmed task management with workplace safety reporting',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
