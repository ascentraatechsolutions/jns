import { useEffect, useState, type FormEvent } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { categories } from '../../data/categories'
import { useCatalogue } from '../../data/catalogue'
import type { Product } from '../../data/types'
import { ALPHABET, WEIGHT_BANDS, weightBand, type ProductQuery } from '../../utils/productFilters'

export interface Draft {
  categories: string[]
  types: string[]
  weights: string[]
  name: string
  letter: string
  availability: string
}

const pick = (q: ProductQuery): Draft => ({ categories: q.categories, types: q.types, weights: q.weights, name: q.name, letter: q.letter, availability: q.availability })

function Group({ title, selected, children }: { title: string; selected: number; children: React.ReactNode }) {
  return (
    <details open className="group/filter border-b border-line pb-3">
      <summary className="flex list-none items-center gap-2 py-2 text-sm font-extrabold text-navy [&::-webkit-details-marker]:hidden">
        {title}
        {selected > 0 && <span className="rounded bg-brand px-1.5 text-[0.6875rem] leading-5 text-white">{selected}</span>}
        <ChevronDown className="ml-auto size-4 text-muted transition-transform group-open/filter:rotate-180" aria-hidden />
      </summary>
      {children}
    </details>
  )
}

function Checks({ title, options, value, onChange }: { title: string; options: { id: string; label: string; count: number }[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Group title={title} selected={value.length}>
      <fieldset>
        <legend className="sr-only">{title}</legend>
        {options.map((o) => (
          <label key={o.id} className="flex cursor-pointer items-center gap-2.5 rounded px-1 py-1.5 text-sm font-medium transition-colors hover:bg-light">
            <input type="checkbox" aria-label={o.label} className="size-4 accent-brand" checked={value.includes(o.id)} onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((v) => v !== o.id))} />
            <span className="flex-1">{o.label}</span>
            <span aria-hidden className="text-xs font-bold text-muted">{o.count}</span>
          </label>
        ))}
      </fieldset>
    </Group>
  )
}

export default function FilterPanel({ query, onApply, onReset }: { query: ProductQuery; onApply: (draft: Draft) => void; onReset: () => void }) {
  const [draft, setDraft] = useState(() => pick(query))
  const { products } = useCatalogue()
  const types = [...new Set(products.map((p) => p.productType).filter(Boolean) as string[])].sort()
  const availability = [...new Set(products.map((p) => p.availabilityStatus).filter(Boolean) as string[])]
  const count = (match: (p: Product) => boolean) => products.filter(match).length
  // Keep in step when the URL changes elsewhere (A–Z bar, header menu, chips).
  useEffect(() => setDraft(pick(query)), [query])
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onApply(draft)
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 space-y-2 overflow-y-auto pr-1">
        <Checks title="Product Category" options={categories.map((c) => ({ id: c.id, label: c.name, count: count((p) => p.category === c.id) }))} value={draft.categories} onChange={(v) => set('categories', v)} />
        <Checks title="Product Type" options={types.map((t) => ({ id: t, label: t, count: count((p) => p.productType === t) }))} value={draft.types} onChange={(v) => set('types', v)} />
        <Checks title="Molecular Weight" options={WEIGHT_BANDS.map((b) => ({ id: b.id, label: `${b.label} g/mol`, count: count((p) => weightBand(p) === b.id) }))} value={draft.weights} onChange={(v) => set('weights', v)} />
        <Group title="Name and Letter" selected={Number(!!draft.name) + Number(!!draft.letter)}>
          <label className="block">
            <span className="field-label">Product Name</span>
            <input className="field !text-sm" value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="Name contains…" />
          </label>
          <label className="mt-3 block">
            <span className="field-label">Alphabetical Letter</span>
            <select className="field !text-sm" value={draft.letter} onChange={(e) => set('letter', e.target.value)}>
              <option value="">All letters</option>
              {ALPHABET.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
        </Group>
        {availability.length > 0 && (
          <label className="block">
            <span className="field-label">Availability</span>
            <select className="field" value={draft.availability} onChange={(e) => set('availability', e.target.value)}>
              <option value="">Any</option>
              {availability.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="flex shrink-0 gap-2 border-t border-line pt-3">
        <button type="submit" className="btn btn-primary btn-sm flex-1 !px-2 whitespace-nowrap">Apply Filters</button>
        <button type="button" onClick={onReset} className="btn btn-outline btn-sm !gap-1.5 !px-2 whitespace-nowrap"><RotateCcw className="size-3.5" aria-hidden />Reset Filters</button>
      </div>
    </form>
  )
}
