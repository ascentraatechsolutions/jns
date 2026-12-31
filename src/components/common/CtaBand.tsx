import { ArrowRight, Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import { useSection, useSite } from '../../content/store'
import SupplyOrbit from '../visual/SupplyOrbit'
import { Backdrop } from './PageHero'
import Reveal from './Reveal'

export default function CtaBand({ title, text, primary, secondary }: { title: string; text?: string; primary: { label: string; to: string }; secondary?: { label: string; to: string } }) {
  const site = useSite()
  const network = useSection('shared.network')
  return (
    <section className="deep">
      <Backdrop />
      <div className="container-x relative grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr]">
        <Reveal className="min-w-0">
          <p className="eyebrow !text-[#b7e07a]">{network.eyebrow}</p>
          <h2 className="max-w-2xl !text-[clamp(1.9rem,1.3rem+2.2vw,3rem)] !text-white">{title}</h2>
          {text && <p className="mt-4 max-w-xl text-lg">{text}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={primary.to} className="btn btn-green">{primary.label} <ArrowRight className="size-4" aria-hidden /></Link>
            {secondary && <Link href={secondary.to} className="btn btn-light">{secondary.label}</Link>}
          </div>
          <p className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-sm font-semibold text-white">
            <a href={site.phoneHref} className="flex items-center gap-2 hover:text-green"><Phone className="size-4 text-green" aria-hidden />{site.phone}</a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-green"><Mail className="size-4 text-green" aria-hidden />{site.email}</a>
          </p>
        </Reveal>
        <Reveal delay={0.15} className="min-w-0"><SupplyOrbit /></Reveal>
      </div>
    </section>
  )
}
