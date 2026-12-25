import type { ReactNode } from 'react'
import Reveal from './Reveal'

export default function SectionHeading({ eyebrow, title, children, center }: { eyebrow: string; title: string; children?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`mb-10 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children && <p className="mt-4">{children}</p>}
    </Reveal>
  )
}
