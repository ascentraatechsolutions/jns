import { Suspense, useEffect, useState } from 'react'
import { ArrowUp, LoaderCircle } from 'lucide-react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import Header from '../components/header/Header'
import Footer from '../components/footer/Footer'

function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!show) return null
  return (
    <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="fixed right-4 bottom-4 z-30 flex size-11 items-center justify-center rounded-full bg-navy text-white shadow-lift hover:bg-brand">
      <ArrowUp className="size-5" aria-hidden />
    </button>
  )
}

export default function MainLayout() {
  const { pathname } = useLocation()
  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded-lg bg-navy px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
        <Suspense fallback={<div className="flex justify-center py-32"><LoaderCircle className="size-8 animate-spin text-brand" aria-label="Loading page" /></div>}>
          <div key={pathname} className="page-in">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
      <BackToTop />
      <ScrollRestoration />
    </>
  )
}
