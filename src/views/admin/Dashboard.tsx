'use client'

import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Eye, FileText, Home, Info, KeyRound, LayoutGrid, LogOut, Mail, Package, Pencil, Phone, Plus, ScrollText, Search, Star, Trash2, Users } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { api, ApiError } from '../../data/api'
import { useCatalogue, CatalogueGate } from '../../data/catalogue'
import { categories, categoryName } from '../../data/categories'
import type { Product } from '../../data/types'
import { ALPHABET, letterCounts, letterOf, matchesSearch, sortProducts } from '../../utils/productFilters'
import { useToast } from '../../components/common/Toast'
import { PAGES } from '../../content/schema'
import { useSite } from '../../content/store'
import Inbox, { useSubmissions } from './Inbox'
import PageEditor from './PageEditor'
import ProductForm from './ProductForm'
import ChangePassword from './ChangePassword'

interface Props {
  email: string
  onSignOut: () => void
  onExpired: () => void
}

function ConfirmDelete({ product, busy, onCancel, onConfirm }: { product: Product; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  return (
    <dialog ref={ref} onClose={onCancel} aria-labelledby="confirm-title" className="m-auto w-[min(26rem,92vw)] rounded-2xl p-6 shadow-lift backdrop:bg-navy-deep/60">
      <h2 id="confirm-title" className="!text-xl">Delete this product?</h2>
      <p className="mt-2 text-sm [overflow-wrap:anywhere]"><strong className="text-navy">{product.name}</strong> will be removed from the website. This cannot be undone.</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-sm bg-red-700 text-white hover:bg-red-800" disabled={busy} onClick={onConfirm}><Trash2 className="size-4" aria-hidden />Delete product</button>
      </div>
    </dialog>
  )
}

const pageIcons: Record<string, typeof Package> = { home: Home, about: Info, products: LayoutGrid, careers: Users, contact: Phone, privacy: ScrollText, terms: ScrollText, refund: ScrollText, shipping: ScrollText }

export default function Dashboard({ email, onSignOut, onExpired }: Props) {
  const { products, reload } = useCatalogue()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [letter, setLetter] = useState('')
  // null adds a new product; undefined keeps the form closed.
  const [editing, setEditing] = useState<Product | null>()
  const [doomed, setDoomed] = useState<Product>()
  const [busy, setBusy] = useState(false)
  const [account, setAccount] = useState(false)
  const site = useSite()
  // The open page is kept in the address, so reloading stays on it.
  const params = useSearchParams()!
  const page = PAGES.find((p) => p.id === params.get('page')) ?? PAGES[0]
  const inbox = params.get('page') === 'emails'
  const mail = useSubmissions(onExpired)
  const unread = mail.items?.filter((m) => !m.read).length ?? 0
  const open = (id: string) => {
    if (id === (inbox ? 'emails' : page.id)) return
    window.history.pushState(null, '', `?page=${id}`)
    window.scrollTo(0, 0)
  }

  const matching = products.filter((p) => (!category || p.category === category) && matchesSearch(p, search))
  const counts = letterCounts(matching)
  const shown = sortProducts(letter ? matching.filter((p) => letterOf(p) === letter) : matching, 'name-asc')
  const groups = [...new Set(shown.map(letterOf))].map((l) => ({ letter: l, items: shown.filter((p) => letterOf(p) === l) }))

  const remove = async () => {
    if (!doomed) return
    setBusy(true)
    try {
      await api(`/admin/products/${doomed.id}`, 'DELETE')
      toast(`${doomed.name} deleted.`)
    } catch (error) {
      const { status, message } = error as ApiError
      if (status === 401) return onExpired()
      toast(message)
    }
    await reload()
    setBusy(false)
    setDoomed(undefined)
  }

  const saved = async (product: Product) => {
    await reload()
    setEditing(undefined)
    // Show the saved product, whatever was being filtered before.
    setSearch('')
    setCategory('')
    setLetter(letterOf(product))
    toast(`${product.name} saved. It is listed under “${letterOf(product)}”.`)
  }

  const stats = [
    { label: 'Products', value: products.length, Icon: Package },
    { label: 'Categories in use', value: new Set(products.map((p) => p.category)).size, Icon: LayoutGrid },
    { label: 'Shown on home page', value: products.filter((p) => p.featured).length, Icon: Star },
  ]
  const navLink = 'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-bold'

  return (
    <div className="min-h-dvh bg-light lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <header className="deep flex flex-wrap items-center gap-3 p-4 !text-white/80 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:p-5">
        <span className="self-start rounded-lg bg-white px-3 py-2"><img src={site.logo} alt={site.name} width={720} height={305} className="h-9 w-auto object-contain lg:h-12" /></span>
        <nav aria-label="Admin" className="flex w-full flex-wrap gap-1 lg:mt-3 lg:min-h-0 lg:flex-1 lg:flex-col lg:flex-nowrap lg:overflow-y-auto lg:[&>*]:shrink-0 lg:[&>*]:py-1.5">
          <Link href="/" target="_blank" className={`${navLink} hover:bg-white/10`}><ExternalLink className="size-4" aria-hidden />View website</Link>
          {PAGES.map((p) => {
            const Icon = pageIcons[p.id] ?? FileText
            return <button key={p.id} type="button" onClick={() => open(p.id)} aria-current={!inbox && page.id === p.id ? 'page' : undefined} className={`${navLink} ${!inbox && page.id === p.id ? 'bg-white/15 text-white' : 'hover:bg-white/10'}`}><Icon className="size-4" aria-hidden />{p.label}</button>
          })}
          <button type="button" onClick={() => open('emails')} aria-current={inbox ? 'page' : undefined} className={`${navLink} ${inbox ? 'bg-white/15 text-white' : 'hover:bg-white/10'}`}>
            <Mail className="size-4" aria-hidden />Emails
            {unread > 0 && <span className="ml-auto rounded-full bg-green px-2 text-xs text-navy">{unread}<span className="sr-only"> unread</span></span>}
          </button>
        </nav>
        <div className="ml-auto flex items-center gap-3 lg:mt-auto lg:ml-0 lg:flex-col lg:items-stretch">
          <p className="hidden text-xs [overflow-wrap:anywhere] sm:block">Signed in as <strong className="block text-white">{email}</strong></p>
          <button type="button" onClick={() => setAccount(true)} className="btn btn-light btn-sm"><KeyRound className="size-4" aria-hidden />Change password</button>
          <button type="button" onClick={onSignOut} className="btn btn-light btn-sm"><LogOut className="size-4" aria-hidden />Sign out</button>
        </div>
      </header>

      <main className="min-w-0 p-4 sm:p-8">
        {inbox ? <Inbox {...mail} onExpired={onExpired} /> : page.id !== 'products' ? <PageEditor key={page.id} page={page} onExpired={onExpired} /> : <CatalogueGate>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="!text-3xl">Product page</h1>
              <p className="text-sm">Changes appear on the website as soon as you save.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setEditing(null)}><Plus className="size-4" aria-hidden />Add product</button>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            {stats.map(({ label, value, Icon }) => (
              <div key={label} className="card flex items-center gap-4 p-4">
                <span className="icon-tile"><Icon className="size-5" aria-hidden /></span>
                <div className="flex flex-col-reverse"><dt className="text-xs font-bold text-muted">{label}</dt><dd className="text-2xl font-extrabold text-navy">{value}</dd></div>
              </div>
            ))}
          </dl>

          <section aria-label="Product list" className="card mt-6 overflow-hidden">
            <div className="flex flex-wrap gap-3 border-b border-line p-4">
              <div className="relative min-w-0 flex-1 basis-60">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
                <input type="search" aria-label="Search products" placeholder="Search name, CAS No. or code" value={search} onChange={(e) => setSearch(e.target.value)} className="field !pl-10 !text-sm" />
              </div>
              <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="field !w-auto !text-sm">
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div role="group" aria-label="Filter by first letter" className="flex flex-wrap gap-1 border-b border-line px-4 py-3">
              {['', ...ALPHABET].map((l) => (
                <button key={l || 'all'} type="button" aria-pressed={letter === l} disabled={!!l && !counts[l] && letter !== l} onClick={() => setLetter(l)} title={l ? `${counts[l] ?? 0} products` : undefined} className={`min-w-8 rounded-md px-2 py-1 text-sm font-extrabold transition-colors disabled:cursor-default disabled:text-muted/40 ${letter === l ? 'bg-brand text-white' : 'text-navy enabled:hover:bg-light'}`}>{l || 'All'}</button>
              ))}
            </div>

            {!shown.length && <p className="px-4 py-14 text-center">{products.length ? 'No products match.' : 'There are no products yet. Add the first one.'}</p>}
            {groups.map((group) => (
              <div key={group.letter}>
                <h2 className="bg-light px-4 py-1.5 !text-sm !text-brand">{group.letter}</h2>
                <ul>
                  {group.items.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 border-t border-line px-4 py-3 hover:bg-light/60">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-navy [overflow-wrap:anywhere]">{p.name}{p.featured && <Star className="ml-1.5 inline size-3.5 fill-green text-green" aria-label="Shown on home page" />}</p>
                        <p className="text-xs text-muted [overflow-wrap:anywhere]">{[categoryName(p.category), p.casNumber && `CAS ${p.casNumber}`, p.productCode].filter(Boolean).join(' · ')}</p>
                      </div>
                      <Link href={`/products/${p.slug}`} aria-label={`View ${p.name}`} title="View on website" className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-navy hover:border-brand hover:text-brand"><Eye className="size-4" aria-hidden /></Link>
                      <button type="button" aria-label={`Edit ${p.name}`} title="Edit" onClick={() => setEditing(p)} className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-navy hover:border-brand hover:text-brand"><Pencil className="size-4" aria-hidden /></button>
                      <button type="button" aria-label={`Delete ${p.name}`} title="Delete" onClick={() => setDoomed(p)} className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-red-700 hover:border-red-700 hover:bg-red-50"><Trash2 className="size-4" aria-hidden /></button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </CatalogueGate>}
      </main>

      {editing !== undefined && <ProductForm product={editing} onClose={() => setEditing(undefined)} onSaved={saved} onExpired={onExpired} />}
      {account && <ChangePassword email={email} onClose={() => setAccount(false)} onExpired={onExpired} />}
      {doomed && <ConfirmDelete product={doomed} busy={busy} onCancel={() => setDoomed(undefined)} onConfirm={remove} />}
    </div>
  )
}
