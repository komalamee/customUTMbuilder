import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'UTM Builder - GrabGifts',
  description: 'Generate and track UTM links for campaigns',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  )
}
