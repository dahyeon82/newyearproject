import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { SessionProvider } from '@/components/SessionProvider'
import { metaCopy } from '@/lib/content'
import './globals.css'

export const metadata: Metadata = {
  title: metaCopy.title,
  description: metaCopy.description,
  generator: 'v0.app',
  openGraph: { type: 'website', locale: 'ko_KR', title: metaCopy.title, description: metaCopy.description },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  colorScheme: 'only light',
  themeColor: '#B50F24',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className="bg-background">
      <body className="bg-background font-sans text-foreground antialiased">
        <SessionProvider>{children}</SessionProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
