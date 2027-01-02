import '@/styles/globals.css'
import '@/styles/site.css'
import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { archivo, ibmPlexMono } from '@/fonts'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Skyline from '@/components/Skyline'
import JsonLd from '@/components/JsonLd'
import { siteGraph } from '@/lib/structured-data'

export const metadata: Metadata = {
  metadataBase: new URL('https://stefankudla.com'),
  icons: {
    apple: [{ url: '/favicon/apple-touch-icon.png', sizes: '180x180' }],
    icon: [
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    shortcut: ['/favicon/favicon.ico'],
    other: [
      {
        rel: 'mask-icon',
        url: '/favicon/safari-pinned-tab.svg',
        color: '#000000',
      },
    ],
  },
  manifest: '/favicon/site.webmanifest',
  alternates: {
    types: { 'application/rss+xml': '/feed.xml' },
  },
  other: {
    'msapplication-TileColor': '#000000',
    'msapplication-config': '/favicon/browserconfig.xml',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#05070f',
}

const RootLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <html
    lang="en"
    className={`dark ${archivo.variable} ${ibmPlexMono.variable}`}
  >
    <body>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <Skyline />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <JsonLd data={siteGraph()} />
      <Analytics />
    </body>
  </html>
)

export default RootLayout
