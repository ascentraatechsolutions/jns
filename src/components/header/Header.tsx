import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, Mail, Menu, MessageCircle, Phone, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useSection, useSite } from '../../content/store'
import { mainNav, productMenu } from '../../data/navigation'

function Logo({ className }: { className: string }) {
  const site = useSite()
  return <img src={site.logo} alt={`${site.name} — home`} width={720} height={305} className={`w-auto object-contain ${className}`} />
}

function TopBar() {
  const site = useSite()
  return (
    <div className="border-b border-line bg-[#eaf4fb] text-xs font-semibold text-navy">
      <div className="container-x flex min-h-9 items-center justify-center gap-x-6 sm:justify-between">
        <div className="flex items-center gap-x-5">
          <a href={`mailto:${site.email}`} className="flex items-center gap-1.5 py-1.5 hover:text-brand"><Mail className="size-3.5" aria-hidden />{site.email}</a>
          <a href={site.phoneHref} className="flex items-center gap-1.5 py-1.5 whitespace-nowrap hover:text-brand"><Phone className="size-3.5" aria-hidden />{site.phone}</a>
        </div>
        <div className="hidden items-center gap-5 md:flex">
          <span className="hidden text-muted lg:inline">{site.tagline}</span>
          <a href={site.whatsappLink('Hello JNS Organics, I have a product enquiry.')} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-brand"><MessageCircle className="size-3.5" aria-hidden />WhatsApp</a>
        </div>
      </div>
    </div>
  )
}

/** A link that knows whether its page, or one under it, is open. */
function NavLink({ to, end, className, onClick, children }: { to: string; end?: boolean; className: (state: { isActive: boolean }) => string; onClick?: () => void; children: ReactNode | ((state: { isActive: boolean }) => ReactNode) }) {
  const pathname = usePathname()!
  const isActive = pathname === to || (!end && pathname.startsWith(`${to}/`))
  return (
    <Link href={to} onClick={onClick} aria-current={isActive ? 'page' : undefined} className={className({ isActive })}>
      {typeof children === 'function' ? children({ isActive }) : children}
    </Link>
  )
}

function ProductsDropdown() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()!
  const search = useSearchParams()!.toString()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => setOpen(false), [pathname, search])

  return (
    <div
      ref={ref}
      className="relative flex items-center"
      // Hover is for a real mouse only: a tap would otherwise open and then toggle shut.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <NavLink to="/products" className={navClass}>{navLabel('Products')}</NavLink>
      <button type="button" aria-label="Show product categories" aria-expanded={open} onClick={(e) => {
        // A mouse click keeps the hover-opened menu open; touch and keyboard toggle it.
        const mouse = (e.nativeEvent as PointerEvent).pointerType === 'mouse'
        setOpen((v) => mouse || !v)
      }} className="-ml-2 px-1.5 py-3 text-navy">
        <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <ul className={`card absolute top-full left-0 z-50 w-64 p-2 shadow-lift transition ${open ? 'visible opacity-100' : 'invisible translate-y-1 opacity-0'}`}>
        {productMenu.map((item) => (
          <li key={item.to}><Link href={item.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-light hover:text-brand">{item.label}</Link></li>
        ))}
      </ul>
    </div>
  )
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  `relative px-3 py-3 text-[0.9rem] font-semibold transition-colors hover:text-brand ${isActive ? 'text-brand' : 'text-navy'}`

/** The shared layoutId makes the underline travel from the old item to the new one. */
const navLabel = (label: string) => ({ isActive }: { isActive: boolean }) => (
  <>
    {label}
    {isActive && <motion.span layoutId="nav-indicator" aria-hidden className="absolute inset-x-3 bottom-1 h-0.5 bg-green" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
  </>
)

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const site = useSite()
  const { quoteLabel } = useSection('site.header')
  // showModal gives focus trapping, Escape to close and an inert page behind.
  useEffect(() => {
    if (!open) return ref.current?.close()
    ref.current?.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} aria-label="Menu" className="drawer m-0 ml-auto h-dvh max-h-none w-[min(22rem,88vw)] max-w-none bg-white">
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <Logo className="h-12" />
          <button type="button" onClick={onClose} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-lg hover:bg-light"><X aria-hidden /></button>
        </div>
        <nav aria-label="Mobile">
          {mainNav.map((item) => (
            <div key={item.to} className="border-b border-line">
              <NavLink to={item.to} end={item.to === '/'} onClick={onClose} className={({ isActive }) => `block py-3.5 font-bold ${isActive ? 'text-brand' : 'text-navy'}`}>{item.label}</NavLink>
              {item.to === '/products' && (
                <details className="pb-2">
                  <summary className="py-1.5 text-sm font-semibold text-muted">Browse categories</summary>
                  {productMenu.map((c) => <Link key={c.to} href={c.to} onClick={onClose} className="block py-2 pl-4 text-sm font-semibold">{c.label}</Link>)}
                </details>
              )}
            </div>
          ))}
        </nav>
        <a href={site.phoneHref} onClick={onClose} className="btn btn-primary mt-6 w-full">{quoteLabel}</a>
        <a href={site.phoneHref} className="btn btn-outline mt-3 w-full"><Phone className="size-4" aria-hidden />{site.phone}</a>
      </div>
    </dialog>
  )
}

export default function Header() {
  const site = useSite()
  const { quoteLabel } = useSection('site.header')
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()!

  useEffect(() => setMenu(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <TopBar />
      <header className={`sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-lg transition-shadow ${scrolled ? 'shadow-card' : ''}`}>
        <div className="container-x flex h-[4.75rem] items-center justify-between gap-3">
          <Link href="/" className="shrink-0"><Logo className="h-12 sm:h-[3.4rem]" /></Link>
          <nav aria-label="Primary" className="hidden items-center gap-1 nav:flex">
            {mainNav.map((item) =>
              item.to === '/products' ? <ProductsDropdown key={item.to} /> : <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navClass}>{navLabel(item.label)}</NavLink>,
            )}
          </nav>
          <div className="flex items-center gap-2">
            <a href={site.phoneHref} className="btn btn-primary hidden sm:inline-flex">{quoteLabel}</a>
            <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" className="flex size-11 items-center justify-center rounded-lg text-navy hover:bg-light nav:hidden"><Menu aria-hidden /></button>
          </div>
        </div>
        <div aria-hidden className="scroll-progress" />
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
    </>
  )
}
