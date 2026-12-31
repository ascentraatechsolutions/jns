'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { api } from './api'
import type { Product } from './types'

interface Catalogue {
  products: Product[]
  status: 'loading' | 'ready' | 'error'
  /** True while any placeholder starter product is still listed. */
  isDemo: boolean
  reload: () => Promise<void>
}

const CatalogueContext = createContext<Catalogue>({ products: [], status: 'loading', isDemo: false, reload: async () => {} })
export const useCatalogue = () => useContext(CatalogueContext)

/** The product list, as held in the database. */
export function CatalogueProvider({ initial, children }: { initial: Product[] | null; children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initial ?? [])
  const [status, setStatus] = useState<Catalogue['status']>(initial ? 'ready' : 'loading')

  const reload = useCallback(async () => {
    try {
      setProducts(await api<Product[]>('/products'))
      setStatus('ready')
    } catch {
      // A failed refresh keeps the list already on screen.
      setStatus((s) => (s === 'ready' ? s : 'error'))
    }
  }, [])

  useEffect(() => {
    reload()
    // Picks up changes made in the dashboard from another tab.
    const onVisible = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  const value = useMemo(() => ({ products, status, reload, isDemo: products.some((p) => p.productCode?.startsWith('DEMO-')) }), [products, status, reload])
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>
}

/** Holds back a product page until there is something to show. */
export function CatalogueGate({ children }: { children: ReactNode }) {
  const { status, reload } = useCatalogue()
  if (status === 'ready') return children
  if (status === 'loading') return <div className="flex justify-center py-32"><LoaderCircle className="size-8 animate-spin text-brand" aria-label="Loading products" /></div>
  return (
    <div className="container-x py-24 text-center">
      <h1 className="!text-3xl">Products are unavailable right now</h1>
      <p className="mx-auto mt-3 max-w-md">We could not load the catalogue. Please try again.</p>
      <button type="button" className="btn btn-primary mt-6" onClick={reload}>Try again</button>
    </div>
  )
}
