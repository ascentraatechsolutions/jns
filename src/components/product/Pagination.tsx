import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ pages, current, onPage }: { pages: number; current: number; onPage: (page: number) => void }) {
  if (pages < 2) return null
  // First, last and the neighbours of the current page; gaps become ellipses.
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - current) <= 1)
  const button = 'flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg border px-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40'
  const idle = 'border-line bg-white text-navy enabled:hover:border-brand enabled:hover:text-brand'
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" className={`${button} ${idle}`} disabled={current === 1} onClick={() => onPage(current - 1)}><ChevronLeft className="size-4" aria-hidden /><span className="max-sm:sr-only">Previous</span></button>
      {shown.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - shown[i - 1] > 1 && <span aria-hidden className="px-1 text-muted">…</span>}
          <button type="button" aria-label={`Page ${n}`} aria-current={n === current ? 'page' : undefined} onClick={() => onPage(n)} className={`${button} ${n === current ? 'border-brand bg-brand text-white' : idle}`}>{n}</button>
        </span>
      ))}
      <button type="button" className={`${button} ${idle}`} disabled={current === pages} onClick={() => onPage(current + 1)}><span className="max-sm:sr-only">Next</span><ChevronRight className="size-4" aria-hidden /></button>
    </nav>
  )
}
