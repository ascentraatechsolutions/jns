import { useState } from 'react'
import { Plus } from 'lucide-react'

export default function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="card divide-y divide-line overflow-hidden !shadow-lift">
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i} className={`border-l-4 transition-colors ${isOpen ? 'border-l-brand bg-[#f9fcfe]' : 'border-l-transparent'}`}>
            <h3 className="!text-base">
              <button type="button" id={`faq-${i}`} aria-expanded={isOpen} aria-controls={`faq-panel-${i}`} onClick={() => setOpen(isOpen ? -1 : i)} className="flex w-full items-center gap-4 px-5 py-5 text-left font-bold hover:text-brand">
                <span aria-hidden className="text-sm font-extrabold text-brand/60">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex-1">{item.q}</span>
                <Plus className={`size-5 shrink-0 text-brand transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} aria-hidden />
              </button>
            </h3>
            {/* Grid rows animate the height; closed panels are hidden from assistive tech. */}
            <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-${i}`} className={`grid transition-[grid-template-rows,visibility] duration-300 ${isOpen ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}>
              <div className="overflow-hidden"><p className="pr-5 pb-5 pl-14">{item.a}</p></div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
