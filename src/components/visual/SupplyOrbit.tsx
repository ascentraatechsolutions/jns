import { FileCheck2, PackageSearch, ShieldCheck, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSection } from '../../content/store'
import MoleculeCanvas from './MoleculeCanvas'

// Positions are percentages of the stage. The SVG shares its 600 × 500 proportions, so 1% = 6 by 5 units.
const stages = [
  { label: 'Sourcing', Icon: PackageSearch, x: 19, y: 17, path: 'M114 85 C 200 90, 220 180, 300 250' },
  { label: 'Quality check', Icon: ShieldCheck, x: 81, y: 24, path: 'M486 120 C 400 110, 390 210, 300 250' },
  { label: 'Documentation', Icon: FileCheck2, x: 20, y: 80, path: 'M120 400 C 200 400, 210 310, 300 250' },
  { label: 'Delivery', Icon: Truck, x: 80, y: 84, path: 'M480 420 C 390 430, 390 310, 300 250' },
]

const orbits = [
  { tilt: -24, colour: '#35c3ff', seconds: 11 },
  { tilt: 34, colour: '#a9dc62', seconds: 15 },
]
const ellipse = 'M70 250 a230 88 0 1 0 460 0 a230 88 0 1 0 -460 0'

/** The supply chain drawn as a molecule with its four stages feeding into it. Decorative only. */
export default function SupplyOrbit() {
  const names = useSection('shared.network')
  const labels = [names.first, names.second, names.third, names.fourth]
  const [still, setStill] = useState(false)
  useEffect(() => setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches), [])
  return (
    <div aria-hidden className="supply-orbit">
      <span className="supply-glow" />
      {[0, 1, 2].map((i) => <span key={i} className="supply-pulse" style={{ animationDelay: `${i * -1.6}s` }} />)}

      <svg viewBox="0 0 600 500" fill="none" className="absolute inset-0 size-full overflow-visible">
        {orbits.map(({ tilt, colour, seconds }) => (
          <g key={tilt} transform={`rotate(${tilt} 300 250)`}>
            <path d={ellipse} stroke="rgb(255 255 255 / 0.16)" strokeWidth="1" />
            {!still && (
              <g fill={colour}>
                <animateMotion dur={`${seconds}s`} repeatCount="indefinite" path={ellipse} />
                <circle r="11" opacity="0.18" />
                <circle r="4.5" />
              </g>
            )}
          </g>
        ))}
        {stages.map(({ label, path }, i) => (
          <g key={label}>
            <path d={path} stroke="rgb(255 255 255 / 0.12)" strokeWidth="1.5" />
            <path d={path} stroke={i % 2 ? '#a9dc62' : '#5fd0ff'} strokeWidth="2" strokeLinecap="round" className="supply-flow" style={{ animationDelay: `${i * -0.7}s` }} />
          </g>
        ))}
      </svg>

      <div className="absolute inset-[21%]"><MoleculeCanvas model="fullerene" /></div>

      {stages.map(({ label, Icon, x, y }, i) => (
        <span key={label} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
          <span className="supply-chip" style={{ animationDelay: `${i * -1.5}s` }}>
            <span className="supply-chip-icon"><Icon className="size-4" strokeWidth={1.8} /></span>
            {labels[i]}
          </span>
        </span>
      ))}
    </div>
  )
}
