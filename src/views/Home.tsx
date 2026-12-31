'use client'

import { ArrowRight, Check, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import SmartLink from '../components/common/SmartLink'
import Editable from '../content/Editable'
import Link from 'next/link'
import { iconFor, imageUrl, paragraphs, useSection, useSite } from '../content/store'
import { useCatalogue } from '../data/catalogue'
import Accordion from '../components/common/Accordion'
import Clients from '../components/common/Clients'
import CtaBand from '../components/common/CtaBand'
import PageHero from '../components/common/PageHero'
import Reveal from '../components/common/Reveal'
import SectionHeading from '../components/common/SectionHeading'
import { MissionVision, Process, Quality, Values } from '../components/common/CompanySections'
import ProductCard from '../components/product/ProductCard'

type Card = { icon: string; title: string; text: string }

// Colours picked out of the team photograph: the two flasks, the hard hat and the racking.
const pointColours = [['#0a66d0', '#e8f2fd'], ['#22862f', '#e9f6ea'], ['#b77900', '#fdf5df'], ['#d25f12', '#fdeee3']]

/** A ribbon of catalogue names. Decorative: the catalogue itself is one click away. */
function Ticker() {
  const { products } = useCatalogue()
  const names = products.slice(0, 18)
  return (
    <div aria-hidden className="marquee border-b border-line bg-white py-4">
      <ul>
        {[...names, ...names].map((p, i) => (
          <li key={i} className="flex items-center gap-3 px-6 text-sm font-extrabold whitespace-nowrap text-navy">
            <span className="h-3 w-1.5 -skew-x-[33deg] bg-gradient-to-b from-brand to-green" />
            {p.name}
            <span className="font-semibold text-muted">CAS {p.casNumber}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function CataloguePreview() {
  const { products, isDemo } = useCatalogue()
  const c = useSection('home.catalogue')
  if (!c.visible) return null
  return (
    <section className="section wash">
      <div className="container-x">
        <SectionHeading eyebrow={c.eyebrow} title={c.title} center>{c.text}</SectionHeading>
        {isDemo && <p className="mb-4 text-center text-xs font-semibold text-muted">Featured entries from the demonstration catalogue</p>}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...products].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, 4).map((p) => <li key={p.id} className="min-w-0"><ProductCard product={p} /></li>)}
        </ul>
        <p className="mt-10 text-center"><Link href="/products" className="btn btn-primary">{c.buttonLabel} <ArrowRight className="size-4" aria-hidden /></Link></p>
      </div>
    </section>
  )
}

export default function Home() {
  const site = useSite()
  const hero = useSection('home.hero')
  const highlights = useSection('home.highlights')
  const ticker = useSection('home.ticker')
  const aboutUs = useSection('home.about')
  const cats = useSection('home.categories')
  const why = useSection('home.why')
  const faq = useSection('home.faq')
  const reach = useSection('home.contact')
  const cta = useSection('home.cta')
  const contacts = [
    { Icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { Icon: Phone, label: 'Phone', value: site.phone, href: site.phoneHref },
    { Icon: MessageCircle, label: 'WhatsApp', value: site.phone, href: site.whatsappLink('Hello JNS Organics, I have a product enquiry.') },
  ]
  return (
    <>
      <Editable id="home.hero">
      <PageHero eyebrow={hero.eyebrow} title={hero.title} text={hero.text} art={imageUrl(hero.image)}>
        <div className="mt-9 flex flex-wrap gap-3">
          <SmartLink to={hero.primaryLink || '/products'} className="btn btn-green">{hero.primaryLabel} <ArrowRight className="size-4" aria-hidden /></SmartLink>
          <SmartLink to={hero.secondaryLink || site.phoneHref} className="btn btn-light">{hero.secondaryLabel}</SmartLink>
        </div>
        <ul className="mt-10 mb-6 grid grid-cols-3 gap-3 sm:flex sm:gap-x-10">
          {(hero.stats as { number: string; label: string }[]).map(({ number, label }, i) => (
            <li key={i} className="border-l-4 border-green pl-3">
              <strong className="block text-3xl leading-none font-extrabold text-white">{number}</strong>
              <span className="text-[0.625rem] leading-4 font-bold tracking-wider uppercase sm:text-xs">{label}</span>
            </li>
          ))}
        </ul>
      </PageHero>
      </Editable>


      <Editable id="home.highlights">
      {highlights.visible && (
        <section aria-label="Company highlights" className="container-x relative z-10 -mt-8">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(highlights.items as Card[]).map((card, i) => {
              const Icon = iconFor(card.icon)
              return (
                <Reveal as="li" key={i} delay={i * 0.08}>
                  <div data-tilt className="card card-hover group h-full p-6 !shadow-lift">
                    <span className="icon-tile mb-4"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                    <strong className="block text-lg text-navy">{card.title}</strong>
                    <span className="text-sm">{card.text}</span>
                  </div>
                </Reveal>
              )
            })}
          </ul>
        </section>
      )}
      </Editable>


      {ticker.visible && <div className="mt-14"><Ticker /></div>}


      <Editable id="home.about">
      {aboutUs.visible && (
        <section className="section wash">
          {/* Two columns of equal height: the photo takes up whatever the text column needs. */}
          <div className="container-x grid gap-10 xl:grid-cols-2 xl:gap-14">
            <Reveal className="min-w-0">
              <div className="flex h-full flex-col gap-3">
                <div className="relative aspect-[1580/725] overflow-hidden rounded-2xl shadow-lift xl:aspect-auto xl:flex-1">
                  <img src={imageUrl(aboutUs.image)} alt="Our team at work" loading="lazy" className="absolute inset-0 size-full object-cover" />
                </div>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(aboutUs.points as { icon: string; text: string }[]).map((point, i) => {
                    const Icon = iconFor(point.icon)
                    const [colour, tint] = pointColours[i % pointColours.length]
                    return (
                      <li key={i} className="card card-hover group flex flex-col items-center gap-2.5 overflow-hidden px-2.5 py-4 text-center text-[0.8125rem] leading-snug font-bold text-navy" style={{ background: `linear-gradient(180deg, ${tint}, #fff 75%)` }}>
                        <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: colour }} />
                        <span className="icon-tile !size-11 !shadow-none" style={{ background: colour }}><Icon className="size-5" strokeWidth={1.8} aria-hidden /></span>
                        {point.text}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="eyebrow">{aboutUs.eyebrow}</p>
              <h2>{aboutUs.title}</h2>
              {paragraphs(aboutUs.text).map((p, i) => <p key={i} className="mt-4">{p}</p>)}
              <div className="mt-8 flex flex-wrap gap-3">
                <SmartLink to={aboutUs.buttonLink || '/about'} className="btn btn-primary">{aboutUs.buttonLabel} <ArrowRight className="size-4" aria-hidden /></SmartLink>
              </div>
            </Reveal>
          </div>
        </section>
      )}
      </Editable>


      <Editable id="home.categories">
      {cats.visible && (
        <section className="section tint">
          <div className="container-x">
            <SectionHeading eyebrow={cats.eyebrow} title={cats.title}>{cats.text}</SectionHeading>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(cats.items as { image: string; title: string; text: string; category: string }[]).map((c, i) => (
                <Reveal as="li" key={i} delay={(i % 4) * 0.1}>
                  <Link href={`/products?category=${c.category}`} data-tilt className="card card-hover group flex h-full flex-col overflow-hidden">
                    <div className="h-56 overflow-hidden rounded-t-xl bg-light">
                      {c.image && <img src={imageUrl(c.image)} alt="" loading="lazy" className={`size-full object-cover ${c.category === 'specialty' ? 'object-top' : ''} transition duration-700 group-hover:scale-110`} />}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="!text-lg">{c.title}</h3>
                      <p className="mt-2 mb-5 text-sm">{c.text}</p>
                      <span className="mt-auto flex items-center justify-between border-t border-line pt-4 text-sm font-extrabold text-brand">{cats.linkLabel} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" aria-hidden /></span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}
      </Editable>


      <Editable id="home.why">
      {why.visible && (
        <section className="section deep">
          <div aria-hidden className="slants"><i /><i /><i /></div>
          <div className="container-x relative">
            <SectionHeading eyebrow={why.eyebrow} title={why.title} center light />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(why.items as { icon: string; text: string }[]).map((reason, i) => {
                const Icon = iconFor(reason.icon)
                return (
                  <Reveal as="li" key={i} delay={(i % 4) * 0.08}>
                    <div data-tilt className="glass group flex h-full items-center gap-4 p-5 lg:flex-col lg:items-start lg:p-6">
                      <span className="icon-tile"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                      <h3 className="!text-base !text-white">{reason.text}</h3>
                    </div>
                  </Reveal>
                )
              })}
            </ul>
          </div>
        </section>
      )}
      </Editable>


      <CataloguePreview />
      <Editable id="home.clients"><Clients /></Editable>
      <Editable id="shared.process"><Process /></Editable>
      <Editable id="shared.quality"><Quality /></Editable>
      <Editable id="shared.mission"><MissionVision /></Editable>
      <Editable id="shared.values"><Values /></Editable>

      <Editable id="home.faq">
      {faq.visible && (
        <section className="section tint">
          <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="eyebrow">{faq.eyebrow}</p>
              <h2>{faq.title}</h2>
              <p className="mt-4 flex items-center gap-2"><Check className="size-5 text-green-dark" aria-hidden />{faq.helpText} <SmartLink to={faq.linkUrl || '/contact'} className="font-bold text-brand underline">{faq.linkLabel}</SmartLink></p>
            </div>
            <Accordion items={faq.items} />
          </div>
        </section>
      )}
      </Editable>


      <Editable id="home.contact">
      {reach.visible && (
        <section className="container-x py-20">
          <SectionHeading eyebrow={reach.eyebrow} title={reach.title} />
          <ul className="grid gap-5 md:grid-cols-3">
            {contacts.map(({ Icon, label, value, href }) => (
              <li key={label}>
                <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card card-hover group flex items-center gap-4 p-5">
                  <span className="icon-tile"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                  <span className="min-w-0"><span className="block text-xs font-bold text-muted uppercase">{label}</span><span className="font-bold break-words text-navy">{value}</span></span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="mt-5 grid gap-5 md:grid-cols-2">
            {site.addresses.map((a, i) => (
              <li key={i} className="card card-hover flex gap-4 p-6">
                <MapPin className="size-7 shrink-0 text-green-dark" strokeWidth={1.6} aria-hidden />
                <div><h3 className="!text-base">{a.label}</h3><address className="mt-1 text-sm not-italic">{a.text}</address></div>
              </li>
            ))}
          </ul>
        </section>
      )}
      </Editable>

      <Editable id="home.cta">
        {cta.visible && <CtaBand title={cta.title} text={cta.text} primary={{ label: cta.primaryLabel, to: cta.primaryLink || '/contact' }} secondary={{ label: cta.secondaryLabel, to: cta.secondaryLink || '/products' }} />}
      </Editable>
    </>
  )
}
