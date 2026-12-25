import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'

export default function Tabs({ label, tabs }: { label: string; tabs: { id: string; title: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(0)
  const id = useId()
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (active + step + tabs.length) % tabs.length
    setActive(next)
    e.currentTarget.querySelectorAll('button')[next].focus()
  }
  return (
    <div className="min-w-0">
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-1.5 overflow-x-auto px-1 pt-1">
        {tabs.map((t, i) => (
          <button key={t.id} type="button" role="tab" id={`${id}-${t.id}-tab`} aria-controls={`${id}-${t.id}`} aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)} className={`shrink-0 rounded-t-lg px-4 py-3 text-sm font-extrabold transition-colors sm:px-5 ${i === active ? 'bg-navy text-white' : 'bg-[#dde3e9] text-navy hover:bg-[#cfd8e1]'}`}>
            {t.title}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`${id}-${t.id}`} aria-labelledby={`${id}-${t.id}-tab`} tabIndex={0} hidden={i !== active} className="rounded-xl border-2 border-navy bg-light p-5">
          {t.content}
        </div>
      ))}
    </div>
  )
}
