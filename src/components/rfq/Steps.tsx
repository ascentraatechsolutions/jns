import { Check } from 'lucide-react'

const steps = ['Your basket', 'Your details', 'Confirmation']

/** Where the visitor is in the quotation request. */
export default function Steps({ current }: { current: number }) {
  return (
    <ol aria-label="Quotation progress" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-bold">
      {steps.map((label, i) => (
        <li key={label} aria-current={i === current ? 'step' : undefined} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden className="hidden h-px w-8 bg-line sm:block" />}
          <span className={`flex size-7 items-center justify-center rounded-md text-xs transition-colors ${i < current ? 'bg-green text-navy' : i === current ? 'bg-brand text-white' : 'border border-line bg-white text-muted'}`}>
            {i < current ? <Check className="size-4" aria-hidden /> : i + 1}
          </span>
          <span className={i === current ? 'text-navy' : 'text-muted'}>{label}</span>
        </li>
      ))}
    </ol>
  )
}
