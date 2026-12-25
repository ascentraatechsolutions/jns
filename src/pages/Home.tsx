import { useState, type FormEvent } from 'react'
import { ArrowRight, BadgePercent, Check, Clock, FlaskConical, Handshake, Headphones, Layers, Mail, MapPin, MessageCircle, Network, Package, Phone, Search, ShieldCheck, Truck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { site, whatsappLink } from '../config/site'
import { about, reasons } from '../data/company'
import { faqs } from '../data/faqs'
import { products } from '../data/products'
import { ALPHABET, letterCounts } from '../utils/productFilters'
import { useSeo } from '../hooks/useSeo'
import Accordion from '../components/common/Accordion'
import CtaBand from '../components/common/CtaBand'
import { Lattice } from '../components/common/PageHero'
import FacilityImage from '../components/common/FacilityImage'
import Reveal from '../components/common/Reveal'
import SectionHeading from '../components/common/SectionHeading'
import { MissionVision, Process, Quality, Values } from '../components/common/CompanySections'
import CategoryArt from '../components/product/CategoryArt'
import ProductCard from '../components/product/ProductCard'

const highlights = [
  { Icon: ShieldCheck, title: 'Quality-focused sourcing', text: 'Products checked against your specifications.' },
  { Icon: Network, title: 'Trusted supplier network', text: 'Reputable manufacturers and suppliers.' },
  { Icon: Package, title: 'Flexible packaging', text: 'For both bulk and small-volume needs.' },
  { Icon: Truck, title: 'Reliable delivery', text: 'Logistics and documentation managed for you.' },
]

const reasonIcons = [Layers, Network, BadgePercent, Clock, Headphones, Package, Handshake, ShieldCheck]

const categoryCards = [
  { art: 'industrial', title: 'Industrial Chemicals', text: 'Acids, alkalis, solvents and process chemicals for manufacturing.', to: 'industrial' },
  { art: 'organic', title: 'Organic and Inorganic Chemicals', text: 'Solvents, reagents, salts and building blocks.', to: 'organic,inorganic' },
  { art: 'metal-catalysts', title: 'Metal Catalysts', text: 'Palladium, nickel, copper and other metal catalysts.', to: 'metal-catalysts' },
  { art: 'specialty', title: 'Specialty Chemicals', text: 'Ligands, coupling reagents and application-specific chemicals.', to: 'specialty' },
] as const

function Hero() {
  const step = (n: number) => ({ animationDelay: `${n * 0.1}s` })
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy-deep via-navy to-[#12406b] text-white/85">
      <Lattice />
      <div className="container-x relative grid items-center gap-10 pt-14 pb-24 sm:pt-20 sm:pb-28 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="hero-in eyebrow !text-green">{site.legalName}</p>
          <h1 style={step(1)} className="hero-in !text-[clamp(2.2rem,1.3rem+3.4vw,3.75rem)] !text-white">
            Your Bridge to <span className="text-[#5cc3f2]">Resilient Chemical</span> Supply Chains
          </h1>
          <p style={step(2)} className="hero-in mt-6 max-w-xl text-lg">Navigating global market volatility with precision, reliability, and technical expertise. We simplify chemical procurement for businesses of all sizes.</p>
          <div style={step(3)} className="hero-in mt-9 flex flex-wrap gap-3">
            <Link to="/products" className="btn btn-green">Explore Our Products <ArrowRight className="size-4" aria-hidden /></Link>
            <Link to="/rfq" className="btn btn-light">Request a Quote</Link>
          </div>
        </div>
        <div className="hero-image-in rounded-2xl border border-white/15 bg-white/5 p-2">
          <FacilityImage priority className="aspect-[4/3]" />
        </div>
      </div>
    </section>
  )
}

function CataloguePreview() {
  const [term, setTerm] = useState('')
  const navigate = useNavigate()
  const counts = letterCounts(products)
  const search = (e: FormEvent) => {
    e.preventDefault()
    navigate(term.trim() ? `/products?q=${encodeURIComponent(term.trim())}` : '/products')
  }
  return (
    <section className="section bg-light">
      <div className="container-x">
        <SectionHeading eyebrow="Product catalogue" title="Explore Our Products" center>Search by name, CAS number or product code, or browse alphabetically.</SectionHeading>
        <form role="search" onSubmit={search} className="mx-auto flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" aria-label="Search products" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="e.g. Acetone or 67-64-1" className="field !pl-11" />
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        <ul className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-1.5">
          {ALPHABET.map((l) => (
            <li key={l}>
              {counts[l] ? (
                <Link to={`/products?letter=${l}`} aria-label={`Products starting with ${l}`} className="flex size-9 items-center justify-center rounded-lg border border-line bg-white text-sm font-bold text-navy hover:border-brand hover:bg-brand hover:text-white">{l}</Link>
              ) : (
                <span aria-hidden className="flex size-9 items-center justify-center rounded-lg text-sm font-bold text-muted/40">{l}</span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-10 mb-4 text-center text-xs font-semibold text-muted">Featured entries from the demonstration catalogue</p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.filter((p) => p.featured).map((p) => <li key={p.id} className="min-w-0"><ProductCard product={p} /></li>)}
        </ul>
        <p className="mt-10 text-center"><Link to="/products" className="btn btn-primary">View All Products <ArrowRight className="size-4" aria-hidden /></Link></p>
      </div>
    </section>
  )
}

export default function Home() {
  useSeo('JNS Organics | Industrial & Specialty Chemical Supplier in Hyderabad', 'JNS Organics supplies industrial and specialty chemicals with reliable sourcing, competitive pricing and timely delivery. Browse products and request a quote.')
  const contacts = [
    { Icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { Icon: Phone, label: 'Phone', value: site.phoneDisplay, href: site.phoneHref },
    { Icon: MessageCircle, label: 'WhatsApp', value: site.phoneDisplay, href: whatsappLink('Hello JNS Organics, I have a product enquiry.') },
  ]
  return (
    <>
      <Hero />

      <section aria-label="Company highlights" className="container-x relative -mt-14">
        <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line shadow-lift sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map(({ Icon, title, text }) => (
            <li key={title} className="group flex gap-4 bg-white p-5 transition-colors hover:bg-[#f9fcfe]">
              <span className="icon-tile transition-colors group-hover:bg-brand group-hover:text-white"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
              <span><strong className="block text-navy">{title}</strong><span className="text-sm">{text}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <Reveal><FacilityImage className="aspect-[4/3]" /></Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">About JNS Organics</p>
            <h2>Connecting Businesses with Reliable Chemical Solutions</h2>
            {about.map((p) => <p key={p} className="mt-4">{p}</p>)}
            <ul className="mt-6 grid gap-2.5 text-sm font-bold text-navy sm:grid-cols-2">
              {['Industrial and specialty chemicals', 'Trusted manufacturers and suppliers', 'Bulk and small-volume supply', 'Documentation and logistics support'].map((point) => (
                <li key={point} className="flex items-center gap-2.5"><Check className="size-4 shrink-0 text-green-dark" aria-hidden />{point}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/about" className="btn btn-primary">Explore Our Company <ArrowRight className="size-4" aria-hidden /></Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-light">
        <div className="container-x">
          <SectionHeading eyebrow="What we supply" title="Our Product Categories">Available in various packaging sizes to meet both bulk and small-volume requirements.</SectionHeading>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categoryCards.map((c, i) => (
              <Reveal as="li" key={c.title} delay={i * 0.08}>
                <Link to={`/products?category=${c.to}`} className="card card-hover group flex h-full flex-col overflow-hidden">
                  <div className="h-40 overflow-hidden border-b border-line bg-[#eef6fc] text-brand">
                    <div className="h-full p-5 transition-transform duration-500 group-hover:scale-110"><CategoryArt id={c.art} /></div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="!text-[1.075rem]">{c.title}</h3>
                    <p className="mt-2 mb-5 text-sm">{c.text}</p>
                    <span className="mt-auto flex items-center justify-between border-t border-line pt-4 text-sm font-bold text-brand">Explore Products <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="The JNS difference" title="Why Choose JNS Organics?" center />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason, i) => {
              const Icon = reasonIcons[i] ?? FlaskConical
              return (
                <Reveal as="li" key={reason} delay={(i % 4) * 0.07} className="card card-hover group flex items-center gap-4 p-5 lg:flex-col lg:items-start">
                  <span className="icon-tile transition-colors group-hover:bg-brand group-hover:text-white"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                  <h3 className="!text-[0.95rem]">{reason}</h3>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      <CataloguePreview />
      <Process />
      <Quality />
      <MissionVision />
      <Values />

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2>Frequently Asked Questions</h2>
            <p className="mt-4 flex items-center gap-2"><Check className="size-5 text-green-dark" aria-hidden />Something else? <Link to="/contact" className="font-bold text-brand underline">Ask our team</Link></p>
          </div>
          <Accordion items={faqs} />
        </div>
      </section>

      <section className="container-x pt-4 pb-20">
        <SectionHeading eyebrow="Reach us" title="Get in Touch" />
        <ul className="grid gap-5 md:grid-cols-3">
          {contacts.map(({ Icon, label, value, href }) => (
            <li key={label}>
              <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card card-hover flex items-center gap-4 p-5">
                <Icon className="size-7 shrink-0 text-brand" strokeWidth={1.6} aria-hidden />
                <span className="min-w-0"><span className="block text-xs font-bold text-muted uppercase">{label}</span><span className="font-bold break-words text-navy">{value}</span></span>
              </a>
            </li>
          ))}
        </ul>
        <ul className="mt-5 grid gap-5 md:grid-cols-2">
          {site.addresses.map((a) => (
            <li key={a.label} className="card flex gap-4 p-6">
              <MapPin className="size-7 shrink-0 text-green-dark" strokeWidth={1.6} aria-hidden />
              <div><h3 className="!text-base">{a.label}</h3><address className="mt-1 text-sm not-italic">{a.text}</address></div>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand title="Looking for a Reliable Chemical Supply Partner?" text="Connect with JNS Organics to discuss your product requirements and customized supply solutions." primary={{ label: 'Contact Our Team', to: '/contact' }} secondary={{ label: 'Explore Products', to: '/products' }} />
    </>
  )
}
