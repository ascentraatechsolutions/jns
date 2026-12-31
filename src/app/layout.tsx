import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/manrope'
import '../styles/globals.css'
import { site } from '../config/site'
import { HOME } from '../lib/meta'
import { loadContent, loadProducts } from '../lib/data'
import Providers from './providers'

// Content and products can change in the dashboard at any moment, so every visit reads them afresh.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: HOME.title, template: `%s | ${site.name}` },
  description: HOME.description,
  icons: {
    icon: [
      { url: '/brand/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/brand/favicon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/brand/favicon-180.png',
  },
}

export const viewport: Viewport = { themeColor: '#102B46' }

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [content, products] = await Promise.all([loadContent(), loadProducts()])
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Providers content={content} products={products}>{children}</Providers>
      </body>
    </html>
  )
}
