import { ArrowRight, Headphones, Network, PackageSearch, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../data/categories'
import { about } from '../data/company'
import { useSeo } from '../hooks/useSeo'
import CtaBand from '../components/common/CtaBand'
import FacilityImage from '../components/common/FacilityImage'
import PageHero from '../components/common/PageHero'
import Reveal from '../components/common/Reveal'
import SectionHeading from '../components/common/SectionHeading'
import { MissionVision, Process, Quality, Values } from '../components/common/CompanySections'

const activities = [
  { Icon: Truck, title: 'Business activities', text: 'Supply and distribution of industrial and specialty chemicals, including support for international trade with documentation and logistics coordination.' },
  { Icon: Network, title: 'Supplier network', text: 'A strong network of trusted manufacturers and suppliers.' },
  { Icon: PackageSearch, title: 'Product sourcing', text: 'Our procurement team sources products based on customer specifications, in bulk or small volumes.' },
  { Icon: Headphones, title: 'Customer support', text: 'Technical product support, and ongoing assistance after delivery.' },
]

export default function About() {
  useSeo('About Us', 'Learn about JNS Organics, a supplier and distributor of industrial and specialty chemicals in Hyderabad: our mission, vision, values and process.')
  return (
    <>
      <PageHero crumb="About Us" title="Building Reliable Chemical Supply Partnerships" aside={<FacilityImage priority className="aspect-[16/10]" />} />
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Company overview" title="Who We Are" />
          <div className="grid gap-6 text-lg md:grid-cols-2">{about.map((p) => <p key={p}>{p}</p>)}</div>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {activities.map(({ Icon, title, text }, i) => (
              <Reveal as="li" delay={i * 0.08} key={title} className="card card-hover border-t-4 !border-t-brand p-6">
                <span className="icon-tile mb-5"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                <h3 className="!text-lg">{title}</h3>
                <p className="mt-2 text-sm">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <section className="section bg-light">
        <div className="container-x">
          <SectionHeading eyebrow="Our presence" title="Company Infrastructure" center>Our company address is in Mallapur, Uppal, Hyderabad, with a registered office in Pocharam.</SectionHeading>
          <Reveal className="mx-auto max-w-5xl"><FacilityImage className="aspect-[4/3]" /></Reveal>
        </div>
      </section>
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Products and services" title="What We Supply">Sourcing, supply, documentation and logistics coordination across these product groups.</SectionHeading>
          <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.id} className="bg-white">
                <Link to={`/products?category=${c.id}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-[#f7fbfe]">
                  <h3 className="!text-lg">{c.name}</h3>
                  <p className="mt-2 mb-4 text-sm">{c.short}</p>
                  <span className="mt-auto flex items-center gap-1.5 text-sm font-bold text-brand">View products <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
                </Link>
              </li>
            ))}
            <li className="flex flex-col justify-center bg-navy p-6 text-white/80">
              <h3 className="!text-lg !text-white">Custom sourcing</h3>
              <p className="mt-2 mb-4 text-sm">Tell us your specification and our procurement team will look for it.</p>
              <Link to="/rfq" className="btn btn-green btn-sm self-start">Request a Quote</Link>
            </li>
          </ul>
        </div>
      </section>
      <MissionVision />
      <Values />
      <Quality />
      <Process />
      <CtaBand title="Let's Build a Reliable Supply Partnership" primary={{ label: 'Contact Us', to: '/contact' }} />
    </>
  )
}
