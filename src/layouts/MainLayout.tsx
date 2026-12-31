'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { ArrowUp } from 'lucide-react'
import { usePathname } from 'next/navigation'
import Header from '../components/header/Header'
import Footer from '../components/footer/Footer'
import { useEditing } from '../content/store'

function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!show) return null
  return (
    <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="fixed right-9 bottom-28 z-30 flex size-11 items-center justify-center rounded-full bg-navy text-white shadow-lift hover:bg-brand">
      <ArrowUp className="size-5" aria-hidden />
    </button>
  )
}

/** One listener drives the cursor light and tilt on every card. */
function useCardLight() {
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let tilted: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>('.card-hover, .glass') ?? null
      if (tilted && tilted !== card) {
        tilted.style.removeProperty('--rx')
        tilted.style.removeProperty('--ry')
        tilted = null
      }
      if (!card || e.pointerType !== 'mouse') return
      const box = card.getBoundingClientRect()
      const x = e.clientX - box.left
      const y = e.clientY - box.top
      card.style.setProperty('--mx', `${x}px`)
      card.style.setProperty('--my', `${y}px`)
      if (still.matches || !card.hasAttribute('data-tilt')) return
      tilted = card
      card.style.setProperty('--rx', `${(0.5 - y / box.height) * 9}deg`)
      card.style.setProperty('--ry', `${(x / box.width - 0.5) * 9}deg`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])
}

export default function MainLayout({ children }: { children: ReactNode }) {
  useCardLight()
  const pathname = usePathname()!
  const editing = useEditing()
  // Marks the page as able to respond to clicks, which the browser tests wait for.
  useEffect(() => {
    document.documentElement.dataset.ready = ''
  }, [])
  return (
    <>
      {/* The dashboard preview shows the page on its own. */}
      {!editing && <a href="#main" className="sr-only z-[80] rounded-lg bg-navy px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>}
      {!editing && <Header />}
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
        <div key={pathname} className="page-in">
          {children}
        </div>
      </main>
      {!editing && <Footer />}
      {!editing && <BackToTop />}
    </>
  )
}
