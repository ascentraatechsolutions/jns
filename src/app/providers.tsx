'use client'

import type { ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { ToastProvider } from '../components/common/Toast'
import { ContentProvider, type Overrides } from '../content/store'
import { CatalogueProvider } from '../data/catalogue'
import type { Product } from '../data/types'

export default function Providers({ content, products, children }: { content: Overrides | null; products: Product[] | null; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <ContentProvider initial={content}>
          <CatalogueProvider initial={products}>{children}</CatalogueProvider>
        </ContentProvider>
      </ToastProvider>
    </MotionConfig>
  )
}
