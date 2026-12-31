'use client'

import { useEffect, useRef, useState } from 'react'
import { Grid3x3, LayoutGrid, List, MessageCircle, PackageSearch, Search, Phone, SlidersHorizontal, X } from 'lucide-react'
import Link from 'next/link'
import { imageUrl, useSection, useSite } from '../content/store'
import PageHero from '../components/common/PageHero'
import { categories, categoryName } from '../data/categories'
import { useCatalogue } from '../data/catalogue'
import { useProducts } from '../hooks/useProducts'
import { PAGE_SIZES, WEIGHT_BANDS, letterOf } from '../utils/productFilters'
import AlphabetBar from '../components/product/AlphabetBar'
import FilterPanel, { type Draft } from '../components/product/FilterPanel'
import Pagination from '../components/product/Pagination'
import ProductCard, { CatalogueCard } from '../components/product/ProductCard'
import { Highlight } from '../components/product/Text'

export default function Products() {
  const site = useSite()
  const hero = useSection('products.hero')
  const { query, view, setQuery, clearAll, activeFilters, items, total, totalBeforeLetter, counts, pages, current, from, to } = useProducts()
  const [drawer, setDrawer] = useState(false)
  const { isDemo } = useCatalogue()
  const dialog = useRef<HTMLDialogElement>(null)
  const top = useRef<HTMLDivElement>(null)
  // The box holds what was typed; the address follows it.
  const [term, setTerm] = useState(query.search)
  useEffect(() => setTerm(query.search), [query.search])

  useEffect(() => {
    if (drawer) dialog.current?.showModal()
    else dialog.current?.close()
  }, [drawer])

  const apply = (d: Draft) => {
    setQuery({ category: d.categories.join(','), type: d.types.join(','), mw: d.weights.join(','), name: d.name.trim(), letter: d.letter, availability: d.availability })
    setDrawer(false)
  }
  const reset = () => {
    clearAll()
    setDrawer(false)
  }
  const names = view === 'names'
  const toTop = () => top.current?.scrollIntoView()
  const goTo = (page: number) => {
    setQuery({ page: page > 1 ? String(page) : '' })
    top.current?.scrollIntoView()
  }

  const chips = [
    query.search && { label: `Search: ${query.search}`, clear: () => setQuery({ q: '' }) },
    query.name && { label: `Name: ${query.name}`, clear: () => setQuery({ name: '' }) },
    query.letter && { label: `Letter: ${query.letter}`, clear: () => setQuery({ letter: '' }) },
    ...query.categories.map((c) => ({ label: categoryName(c), clear: () => setQuery({ category: query.categories.filter((x) => x !== c).join(',') }) })),
    ...query.types.map((t) => ({ label: t, clear: () => setQuery({ type: query.types.filter((x) => x !== t).join(',') }) })),
    ...query.weights.map((w) => ({ label: `${WEIGHT_BANDS.find((b) => b.id === w)?.label ?? w} g/mol`, clear: () => setQuery({ mw: query.weights.filter((x) => x !== w).join(',') }) })),
    query.availability && { label: query.availability, clear: () => setQuery({ availability: '' }) },
  ].filter(Boolean) as { label: string; clear: () => void }[]
  const filterCount = chips.length - (query.search ? 1 : 0)
  const filterBadge = filterCount > 0 && <span className="rounded bg-green px-1.5 text-xs leading-5 font-extrabold text-navy">{filterCount}<span className="sr-only"> active</span></span>

  // In A–Z order, show a heading wherever the first letter changes.
  const grouped = view !== 'grid' && query.sort !== 'category' && !query.letter
  const sections: { letter: string; items: typeof items }[] = []
  for (const p of items) {
    const letter = grouped ? letterOf(p) : ''
    const last = sections[sections.length - 1]
    if (last && last.letter === letter) last.items.push(p)
    else sections.push({ letter, items: [p] })
  }
  // Replays the entrance when the set of results changes, but not on each keystroke.
  const resultsKey = [query.letter, query.categories, query.types, query.weights, query.name, query.sort, query.perPage, current, view].join('|')

  return (
    <>
      <PageHero crumb="Products" eyebrow={hero.eyebrow} art={imageUrl(hero.image)} compact title={hero.title} text={hero.text} />
      <div ref={top} className="scroll-mt-20" />
      <AlphabetBar active={query.letter} counts={counts} total={totalBeforeLetter} onSelect={(letter) => { setQuery({ letter }); toTop() }} />

      <div className="border-b border-line bg-light">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 pt-5 pb-4">
          <div>
            <p className="text-2xl font-extrabold text-brand-dark">Total Products : {total}</p>
            {isDemo && <p className="mt-1 text-xs font-bold text-amber-900">Demonstration data, not confirmed inventory</p>}
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <div role="search" className="relative min-w-0 basis-full sm:w-96 sm:basis-auto">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-navy" aria-hidden />
              <input type="search" aria-label="Search by product name, code, CAS number, category or synonym" placeholder="Enter product name, CAS No. or code" value={term} onChange={(e) => { setTerm(e.target.value); setQuery({ q: e.target.value }) }} className="field !border-brand-dark !px-11 !text-sm [&::-webkit-search-cancel-button]:hidden" />
              {query.search && <button type="button" aria-label="Clear search" onClick={() => setQuery({ q: '' })} className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-navy hover:bg-light"><X className="size-4" aria-hidden /></button>}
            </div>
            <a href={site.whatsappLink('Hello JNS Organics, I need help finding a product.')} target="_blank" rel="noreferrer" className="btn bg-[#0b6e4f] text-white hover:bg-[#095c42]"><MessageCircle className="size-4" aria-hidden />Need help?</a>
          </div>
        </div>
      </div>

      <div className="container-x py-7">
        <div className={names ? '' : 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]'}>
          <section aria-label="Product results" className="@container min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-sm font-bold text-navy">
                {total ? `Showing ${from}–${to} of ${total}` : 'No products'}
                {query.letter && ` · ${total} under “${query.letter}”`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className={`btn btn-outline btn-sm ${names ? '' : 'lg:hidden'}`} onClick={() => setDrawer(true)}><SlidersHorizontal className="size-4" aria-hidden />Filters {filterBadge}</button>
                <select aria-label="Sort products" className="field !min-h-10 !w-auto !py-1.5 !text-sm" value={query.sort} onChange={(e) => setQuery({ sort: e.target.value })}>
                  <option value="name-asc">Name: A–Z</option>
                  <option value="name-desc">Name: Z–A</option>
                  <option value="category">Category</option>
                </select>
                {!names && (
                  <select aria-label="Products per page" className="field !min-h-10 !w-auto !py-1.5 !text-sm" value={query.perPage} onChange={(e) => setQuery({ per: e.target.value })}>
                    {PAGE_SIZES.map((n) => <option key={n} value={n}>{n} per page</option>)}
                  </select>
                )}
                <div role="group" aria-label="Layout" className="flex rounded-lg border border-line p-0.5">
                  {([['names', Grid3x3], ['grid', LayoutGrid], ['list', List]] as const).map(([mode, Icon]) => (
                    <button key={mode} type="button" aria-label={`${mode} view`} title={`${mode} view`} aria-pressed={view === mode} onClick={() => setQuery({ view: mode === 'names' ? '' : mode, page: '' })} className={`flex size-9 items-center justify-center rounded-md transition-colors ${view === mode ? 'bg-brand text-white' : 'hover:bg-light'}`}><Icon className="size-4" aria-hidden /></button>
                  ))}
                </div>
              </div>
            </div>

            {!names && (
              <ul aria-label="Product categories" className="mb-4 flex gap-2 overflow-x-auto pb-1">
                {[{ id: '', name: 'All categories' }, ...categories].map((c) => {
                  const on = c.id ? query.categories.length === 1 && query.categories[0] === c.id : !query.categories.length
                  return (
                    <li key={c.id} className="shrink-0">
                      <button type="button" aria-pressed={on} onClick={() => setQuery({ category: c.id })} className={`rounded-full px-4 py-2 text-[0.8125rem] font-bold transition-colors ${on ? 'bg-brand text-white shadow-card' : 'bg-light text-brand-dark hover:bg-[#dcebf7]'}`}>{c.name}</button>
                    </li>
                  )
                })}
              </ul>
            )}

            {activeFilters && (
              <ul aria-label="Active filters" className="mb-4 flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                  <li key={chip.label} className="results-in"><button type="button" onClick={chip.clear} aria-label={`Remove filter ${chip.label}`} className="flex items-center gap-1.5 rounded-md border border-brand/30 bg-white py-1 pr-2 pl-3 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white">{chip.label}<X className="size-3.5" aria-hidden /></button></li>
                ))}
                <li><button type="button" onClick={clearAll} className="px-2 text-xs font-bold text-navy underline">Clear all</button></li>
              </ul>
            )}

            {!total ? (
              <div className="card results-in px-6 py-16 text-center">
                <PackageSearch className="mx-auto size-14 text-brand" strokeWidth={1.3} aria-hidden />
                <h2 className="mt-4 !text-2xl">No matching products</h2>
                <p className="mx-auto mt-2 max-w-md">Try a different name or CAS number. We can also source custom products to your specification.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" className="btn btn-primary" onClick={clearAll}>Clear filters</button>
                  <a href={site.phoneHref} className="btn btn-outline">Send us your requirement</a>
                </div>
              </div>
            ) : (
              <div key={resultsKey} className="results-in">
                {sections.map((section) => (
                  <div key={section.letter} className="mb-6 last:mb-0">
                    {section.letter && <h2 className="mb-3 flex items-center gap-3 !text-lg !text-brand">{section.letter}<span aria-hidden className="h-px flex-1 bg-line" /></h2>}
                    <ul className={names ? 'grid gap-3 @md:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4 @6xl:grid-cols-5 @6xl:gap-x-6 @6xl:gap-y-5' : view === 'grid' ? 'grid gap-4 @lg:grid-cols-2 @3xl:grid-cols-3' : 'space-y-3'}>
                      {section.items.map((p) => (
                        <li key={p.id} className="min-w-0">
                          {names ? (
                            <article className="h-full">
                              <h3 className="h-full !text-[0.9375rem] !font-medium !tracking-normal">
                                <Link href={`/products/${p.slug}`} className="flex h-full min-h-12 items-center justify-center rounded-md border border-[#cfe3f4] bg-gradient-to-br from-[#e3f1fc] to-[#d5e9f6] px-3 py-2 text-center font-semibold text-navy transition duration-200 [overflow-wrap:anywhere] hover:-translate-y-1 hover:border-transparent hover:from-brand-dark hover:to-brand hover:text-white hover:shadow-lift"><span><Highlight text={p.name} term={query.search} /></span></Link>
                              </h3>
                            </article>
                          ) : view === 'grid' ? (
                            <CatalogueCard product={p} term={query.search} />
                          ) : (
                            <ProductCard product={p} layout="list" term={query.search} />
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {!names && <div className="mt-8"><Pagination pages={pages} current={current} onPage={goTo} /></div>}

            <div className="card mt-8 flex flex-wrap items-center justify-between gap-4 border-l-4 !border-l-green p-5">
              <div>
                <p className="font-extrabold text-navy">Can't find the product you need?</p>
                <p className="text-sm">We source custom products to customer specifications.</p>
              </div>
              <a href={site.phoneHref} className="btn btn-green"><Phone className="size-4" aria-hidden />Request a Quote</a>
            </div>
          </section>

          {!names && (
            <aside aria-label="Product filters" className="hidden lg:block">
              <div className="sticky top-24 overflow-hidden rounded-md border border-line bg-light">
                <h2 className="flex items-center gap-2 bg-navy px-4 py-3 !text-base !text-white"><SlidersHorizontal className="size-4" aria-hidden />Filters {filterBadge}</h2>
                <div className="flex max-h-[calc(100dvh-11rem)] flex-col p-4">
                  <FilterPanel query={query} onApply={apply} onReset={reset} />
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      <dialog ref={dialog} onClose={() => setDrawer(false)} onClick={(e) => e.target === e.currentTarget && setDrawer(false)} aria-label="Product filters" className="drawer drawer-left m-0 h-dvh max-h-none w-[min(21rem,90vw)] bg-white">
        <div className="flex h-full flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 !text-xl">Filters {filterBadge}</h2>
            <button type="button" aria-label="Close filters" onClick={() => setDrawer(false)} className="flex size-11 items-center justify-center rounded-lg hover:bg-light"><X aria-hidden /></button>
          </div>
          <FilterPanel query={query} onApply={apply} onReset={reset} />
        </div>
      </dialog>
    </>
  )
}
