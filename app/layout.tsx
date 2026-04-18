import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ImpactGolf — Play. Give. Win.',
  description:
    'A subscription golf platform combining score tracking, monthly prize draws, and charity giving.',
  keywords: ['golf', 'charity', 'prize draw', 'stableford', 'subscription'],
  openGraph: {
    title: 'ImpactGolf — Play. Give. Win.',
    description: 'Every round you play changes a life.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  )
}
