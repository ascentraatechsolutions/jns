'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { BadgeCheck, BadgePercent, Check, ClipboardList, Clock, Eye, FileCheck2, FlaskConical, Gem, Handshake, Headphones, Layers, Network, Package, PackageSearch, ShieldCheck, Target, Timer, Truck, type LucideIcon } from 'lucide-react'
import { api } from '../data/api'
import { bundled } from './assets'
import { SECTIONS, type ICONS } from './schema'

/** True inside the dashboard's page preview. Read once, so it survives movement within the page. */
export const editing = typeof window !== 'undefined' && window.self !== window.top && new URLSearchParams(window.location.search).has('edit')

const never = () => () => {}
/** The same answer for rendering: false on the server and while the page is first taken over, so both match. */
export const useEditing = () => useSyncExternalStore(never, () => editing, () => false)

export type Overrides = Record<string, Record<string, unknown>>

const ContentContext = createContext<{ overrides: Overrides; ready: boolean; reload: () => Promise<void> }>({ overrides: {}, ready: false, reload: async () => {} })
export const useContentStore = () => useContext(ContentContext)

export function ContentProvider({ initial, children }: { initial: Overrides | null; children: ReactNode }) {
  const [overrides, setOverrides] = useState<Overrides>(initial ?? {})
  const [ready, setReady] = useState(initial !== null)

  const reload = useCallback(async () => {
    try {
      setOverrides(await api<Overrides>('/content'))
    } catch {
      // Without the server the site still shows its built-in wording.
    }
    setReady(true)
  }, [])

  useEffect(() => {
    reload()
    // Picks up changes saved in the dashboard from another tab.
    const onVisible = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  // In the preview the dashboard says when to refresh, and links must not lead away from the page.
  useEffect(() => {
    if (!editing) return
    const onMessage = (e: MessageEvent) => e.origin === window.location.origin && e.data?.type === 'jns-reload' && reload()
    const stay = (e: Event) => {
      const link = (e.target as Element).closest?.('a')
      if (e.type === 'submit' || (link && !link.getAttribute('href')?.startsWith('#'))) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('click', stay, true)
    window.addEventListener('submit', stay, true)
    return () => {
      window.removeEventListener('message', onMessage)
      window.removeEventListener('click', stay, true)
      window.removeEventListener('submit', stay, true)
    }
  }, [reload])

  const value = useMemo(() => ({ overrides, ready, reload }), [overrides, ready, reload])
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

/** A section's current values: the built-in ones, replaced by whatever was saved. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useSection<T = Record<string, any>>(key: string): T & { visible: boolean } {
  const { overrides } = useContentStore()
  return { visible: true, ...SECTIONS.get(key)!.defaults, ...overrides[key] } as T & { visible: boolean }
}

export interface Address { label: string; text: string; mapQuery: string; mapEmbed?: string }

/** Company details, with the links that are worked out from them. */
export function useSite() {
  const s = useSection<{ name: string; legalName: string; logo: string; email: string; phone: string; whatsapp: string; tagline: string; addresses: Address[]; hours: { days: string; time: string }[] }>('site.details')
  return {
    ...s,
    logo: imageUrl(s.logo),
    phoneHref: `tel:+${s.phone.replace(/\D/g, '')}`,
    whatsappLink: (message: string) => `https://wa.me/${s.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`,
  }
}

/** Turns a stored picture name into an address the browser can load. */
export function imageUrl(value: string) {
  if (!value?.startsWith('asset:')) return value
  return bundled[value.slice('asset:'.length)]?.src ?? ''
}

export const paragraphs = (value: string) => value.split(/\n\s*\n/).filter((p) => p.trim())

export const iconMap: Record<(typeof ICONS)[number], LucideIcon> = {
  'shield-check': ShieldCheck, network: Network, package: Package, truck: Truck, layers: Layers, 'badge-percent': BadgePercent,
  clock: Clock, headphones: Headphones, handshake: Handshake, flask: FlaskConical, 'file-check': FileCheck2, check: Check,
  'badge-check': BadgeCheck, timer: Timer, gem: Gem, 'clipboard-list': ClipboardList, 'package-search': PackageSearch, target: Target, eye: Eye,
}
export const iconFor = (name: string) => iconMap[name as keyof typeof iconMap] ?? Check
