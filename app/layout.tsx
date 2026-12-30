import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono } from 'next/font/google'
import { metaCopy } from '@/lib/content'
import './globals.css'

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-jetbrains',
  // 글꼴이 늦거나 막혀도 글자 그림이 깨지지 않게 고정폭 글꼴로만 대신한다.
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
})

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
    <html
      lang="ko"
      className={`bg-background ${jetbrains.variable}`}
    >
      <body className="bg-background font-sans text-foreground antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
