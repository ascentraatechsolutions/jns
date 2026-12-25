import type { ReactNode } from 'react'
import Breadcrumbs from './Breadcrumbs'

export function Lattice() {
  return (
    <svg aria-hidden className="drift pointer-events-none absolute -top-10 right-0 h-[130%] w-1/2 text-white/[0.07]" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 300" fill="none" stroke="currentColor" strokeWidth="1.5">
      {[[60, 50], [112, 50], [86, 95], [250, 90], [302, 90], [276, 135], [328, 135], [170, 215], [222, 215], [330, 250]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 30}l26 15v30l-26 15-26-15v-30z`} />
      ))}
    </svg>
  )
}

export default function PageHero({ crumb, title, text, children, aside }: { crumb: string; title: string; text?: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy-deep via-navy to-[#123a60] text-white/80">
      <Lattice />
      <div className={`container-x relative py-10 sm:py-14 ${aside ? 'grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]' : ''}`}>
        <div className="hero-in">
          <Breadcrumbs items={[{ label: crumb }]} light />
          <h1 className="mt-5 max-w-3xl !text-white">{title}</h1>
          <span aria-hidden className="mt-5 block h-1 w-16 bg-green" />
          {text && <p className="mt-5 max-w-2xl text-lg">{text}</p>}
          {children}
        </div>
        {aside && <div className="hero-image-in">{aside}</div>}
      </div>
    </section>
  )
}
