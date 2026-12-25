import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { products } from '../data/products'
import type { Product } from '../data/types'
import { useToast } from '../components/common/Toast'

export const UNITS = ['kg', 'g', 'L', 'mL', 'Units', 'Other'] as const

export interface RfqLine {
  productId: string
  quantity: string
  unit: string
}

interface RfqState {
  lines: (RfqLine & { product: Product })[]
  has: (id: string) => boolean
  add: (product: Product) => void
  update: (id: string, patch: Partial<RfqLine>) => void
  remove: (id: string) => void
  clear: () => void
}

const KEY = 'jns-rfq-v1'
const RfqContext = createContext<RfqState | null>(null)

function load(): RfqLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    // Drop anything stale or malformed, e.g. products removed from the catalogue.
    return saved.filter((l): l is RfqLine => !!l && typeof l.quantity === 'string' && typeof l.unit === 'string' && products.some((p) => p.id === l.productId))
  } catch {
    return []
  }
}

export function RfqProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<RfqLine[]>(load)
  const toast = useToast()

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(raw))
    } catch {
      /* Storage can be unavailable in private mode; the basket still works in memory. */
    }
  }, [raw])

  useEffect(() => {
    const sync = (e: StorageEvent) => e.key === KEY && setRaw(load())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const has = useCallback((id: string) => raw.some((l) => l.productId === id), [raw])

  const add = useCallback(
    (product: Product) => {
      if (raw.some((l) => l.productId === product.id)) {
        toast(`${product.name} is already in your RFQ basket.`)
        return
      }
      setRaw((prev) => (prev.some((l) => l.productId === product.id) ? prev : [...prev, { productId: product.id, quantity: '', unit: 'kg' }]))
      toast(`${product.name} added to your RFQ basket.`)
    },
    [raw, toast],
  )

  const value = useMemo<RfqState>(
    () => ({
      lines: raw.map((l) => ({ ...l, product: products.find((p) => p.id === l.productId)! })),
      has,
      add,
      update: (id, patch) => setRaw((prev) => prev.map((l) => (l.productId === id ? { ...l, ...patch } : l))),
      remove: (id) => setRaw((prev) => prev.filter((l) => l.productId !== id)),
      clear: () => setRaw([]),
    }),
    [raw, has, add],
  )

  return <RfqContext.Provider value={value}>{children}</RfqContext.Provider>
}

export function useRFQ() {
  const ctx = useContext(RfqContext)
  if (!ctx) throw new Error('useRFQ must be used inside RfqProvider')
  return ctx
}
