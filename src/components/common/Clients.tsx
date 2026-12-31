import { imageUrl, useSection } from '../../content/store'
import SectionHeading from './SectionHeading'

type Logo = { src: string; name: string }

// Each half of a row must be wider than the screen, or the loop shows a gap.
const MIN_PER_HALF = 14

function Row({ items, reverse = false }: { items: Logo[]; reverse?: boolean }) {
  const half = Array.from({ length: Math.ceil(MIN_PER_HALF / items.length) }, () => items).flat()
  return (
    <div className={`marquee client-row ${reverse ? 'client-row-right' : ''}`} aria-hidden={reverse || undefined}>
      <ul style={{ animationDuration: `${half.length * 4}s` }}>
        {[...half, ...half].map((logo, i) => {
          const copy = i >= items.length
          return (
            <li key={i} className="shrink-0 px-2.5 py-2.5" aria-hidden={copy || undefined}>
              <div className="card flex h-24 w-48 items-center justify-center px-4 py-3 sm:w-56">
                <img src={logo.src} alt={copy ? '' : logo.name} className="max-h-full max-w-full object-contain" />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function Clients() {
  const s = useSection('home.clients')
  const logos: Logo[] = (s.logos as { image: string; name: string }[]).filter((l) => l.image).map((l) => ({ src: imageUrl(l.image), name: l.name }))
  if (!s.visible || !logos.length) return null
  // The second row starts halfway through, so the same logo is not stacked above itself.
  const middle = Math.ceil(logos.length / 2)
  const shifted = [...logos.slice(middle), ...logos.slice(0, middle)]
  return (
    <section className="section tint" aria-label="Our clients">
      <div className="container-x">
        <SectionHeading eyebrow={s.eyebrow} title={s.title} center>{s.text}</SectionHeading>
      </div>
      <Row items={logos} />
      <Row items={shifted} reverse />
    </section>
  )
}
