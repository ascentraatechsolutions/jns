import { ArrowRight, Mail, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { site } from '../../config/site'
import { Lattice } from './PageHero'
import Reveal from './Reveal'

export default function CtaBand({ title, text, primary, secondary }: { title: string; text?: string; primary: { label: string; to: string }; secondary?: { label: string; to: string } }) {
  return (
    <section className="relative overflow-hidden bg-navy text-white/80">
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand to-green" />
      <Lattice />
      <Reveal className="container-x relative grid items-center gap-8 py-14 sm:py-16 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h2 className="max-w-2xl !text-white">{title}</h2>
          {text && <p className="mt-4 max-w-xl">{text}</p>}
          <p className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-sm font-semibold text-white">
            <a href={site.phoneHref} className="flex items-center gap-2 hover:text-green"><Phone className="size-4 text-green" aria-hidden />{site.phoneDisplay}</a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-green"><Mail className="size-4 text-green" aria-hidden />{site.email}</a>
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link to={primary.to} className="btn btn-green">{primary.label} <ArrowRight className="size-4" aria-hidden /></Link>
          {secondary && <Link to={secondary.to} className="btn btn-light">{secondary.label}</Link>}
        </div>
      </Reveal>
    </section>
  )
}
