import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Breadcrumbs({ items, light }: { items: { label: string; to?: string }[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap items-center gap-1.5 text-sm font-medium ${light ? 'text-white/65' : 'text-muted'}`}>
        {[{ label: 'Home', to: '/' }, ...items].map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {item.to ? <Link to={item.to} className={light ? 'hover:text-white' : 'hover:text-brand'}>{item.label}</Link> : <span aria-current="page" className={light ? 'text-white' : 'text-navy'}>{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
