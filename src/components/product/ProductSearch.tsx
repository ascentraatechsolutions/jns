import { useId, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCatalogue } from '../../data/catalogue'
import { matchesSearch, sortProducts } from '../../utils/productFilters'

/** Search with suggestions, for jumping straight to a product. */
export default function ProductSearch({ className = '' }: { className?: string }) {
  const [term, setTerm] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const router = useRouter()
  const { products } = useCatalogue()
  const id = useId()
  const matches = term.trim() ? sortProducts(products.filter((p) => matchesSearch(p, term)), 'name-asc').slice(0, 6) : []
  const shown = open && matches.length > 0

  const go = (slug: string) => {
    setOpen(false)
    setTerm('')
    router.push(`/products/${slug}`)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const chosen = shown ? matches[active] : undefined
    if (chosen) go(chosen.slug)
    else if (term.trim()) router.push(`/products?q=${encodeURIComponent(term.trim())}`)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false)
    if (!matches.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
    e.preventDefault()
    setOpen(true)
    setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % matches.length : (a <= 0 ? matches.length : a) - 1))
  }

  return (
    <form role="search" onSubmit={submit} className={`relative ${className}`}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-navy" aria-hidden />
      <input
        role="combobox"
        aria-label="Find a product"
        aria-expanded={shown}
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
        className="field !border-brand-dark !pl-11 !text-sm"
        placeholder="Name, CAS No. or product code"
        autoComplete="off"
        value={term}
        onChange={(e) => {
          setTerm(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      <ul id={id} role="listbox" aria-label="Suggested products" hidden={!shown} className="absolute top-full right-0 left-0 z-30 mt-1 overflow-hidden rounded-lg border border-line bg-white shadow-lift">
        {matches.map((p, i) => (
          <li
            key={p.id}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === active}
            // Keeps focus in the box, so blur does not close the list before the click lands.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => go(p.slug)}
            className={`cursor-pointer border-b border-line px-4 py-2.5 text-sm last:border-0 hover:bg-light ${i === active ? 'bg-light' : ''}`}
          >
            <span className="block font-bold text-navy [overflow-wrap:anywhere]">{p.name}</span>
            <span className="text-xs text-muted">{[p.casNumber && `CAS ${p.casNumber}`, p.productCode].filter(Boolean).join(' · ')}</span>
          </li>
        ))}
      </ul>
    </form>
  )
}
