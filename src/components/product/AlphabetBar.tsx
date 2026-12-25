import { motion } from 'framer-motion'
import { ALPHABET } from '../../utils/productFilters'

/** Full-width A–Z directory. The chosen letter drops a tab below the bar. */
export default function AlphabetBar({ active, counts, total, onSelect }: { active: string | null; counts: Record<string, number>; total: number; onSelect: (letter: string) => void }) {
  const style = 'relative flex h-[4.5rem] shrink-0 items-center justify-center text-lg font-extrabold text-white transition-colors enabled:hover:bg-white/10 disabled:text-white/35 focus-visible:!-outline-offset-4'
  const marker = <motion.span layoutId="letter-marker" aria-hidden className="absolute inset-x-0.5 top-3 -bottom-3 rounded-b-2xl rounded-t-md bg-navy" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
  const scrollIntoRow = (el: HTMLButtonElement | null) => {
    const bar = el?.parentElement
    if (el && bar) bar.scrollLeft = el.offsetLeft - bar.offsetLeft - bar.clientWidth / 2
  }
  return (
    <div className="relative z-10 h-[4.5rem] bg-brand-dark">
      <div className="container-x">
        {/* The row is taller than the bar, giving the tab room to hang below it. */}
        <div role="group" aria-label="Filter products by first letter" className="flex h-[5.25rem] items-start overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
          <button type="button" aria-pressed={active === ''} aria-label="All" title={`All ${total} products`} onClick={() => onSelect('')} className={`${style} px-4`}>
            {active === '' && marker}
            <span className="relative">All</span>
          </button>
          {ALPHABET.map((l) => {
            const count = counts[l] ?? 0
            const on = active === l
            const label = `${count} ${count === 1 ? 'product' : 'products'}`
            return (
              <button
                key={l}
                type="button"
                // The selected letter stays clickable even if other filters emptied it.
                disabled={!count && !on}
                aria-pressed={on}
                aria-label={`${l}: ${label}`}
                title={label}
                onClick={() => onSelect(on ? '' : l)}
                className={`${style} min-w-10 flex-1`}
                ref={on ? scrollIntoRow : undefined}
              >
                {on && marker}
                <span className="relative">{l}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
