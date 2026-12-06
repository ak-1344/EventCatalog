import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Noto_Sans_Devanagari } from 'next/font/google'
import { AppProviders } from './providers'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--geist-mono' })
const hindi = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--hindi-sans' })

export const metadata: Metadata = {
  title: 'Event Catalog | कार्यक्रम सूची',
  description: 'Community event records and downloadable catalogues.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f5f7fa',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi" className={`${geist.variable} ${geistMono.variable} ${hindi.variable} bg-background`}>
      <body className="antialiased">
        <AppProviders>
          {children}
        </AppProviders>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
