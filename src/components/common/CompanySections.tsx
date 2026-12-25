import { BadgeCheck, Check, ClipboardList, Eye, FileCheck2, Gem, Handshake, Headphones, PackageSearch, ShieldCheck, Target, Timer, Truck } from 'lucide-react'
import { mission, processSteps, qualityPoints, values, vision } from '../../data/company'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const valueIcons = [Handshake, BadgeCheck, Timer, Gem]
const stepIcons = [ClipboardList, PackageSearch, ShieldCheck, FileCheck2, Truck, Headphones]

export function Process() {
  return (
    <section className="section bg-light">
      <div className="container-x">
        <SectionHeading eyebrow="How we work" title="Our Process" center />
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {processSteps.map((step, i) => {
            const Icon = stepIcons[i]
            return (
              <Reveal as="li" key={step} delay={(i % 3) * 0.08} className="card group flex items-center gap-4 p-5">
                <span className="icon-tile transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-white"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                <p className="flex-1 text-sm font-bold text-navy">{step}</p>
                <span aria-hidden className="text-3xl font-extrabold text-brand/20">{String(i + 1).padStart(2, '0')}</span>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export function MissionVision() {
  return (
    <section className="section">
      <div className="container-x grid gap-5 md:grid-cols-2">
        {[
          { title: 'Our Mission', text: mission, Icon: Target, dark: true },
          { title: 'Our Vision', text: vision, Icon: Eye, dark: false },
        ].map(({ title, text, Icon, dark }, i) => (
          <Reveal key={title} delay={i * 0.1} className={`rounded-xl border p-8 sm:p-11 ${dark ? 'border-navy bg-navy text-white/85' : 'border-line bg-light'}`}>
            <Icon className={`mb-6 size-10 ${dark ? 'text-green' : 'text-brand'}`} strokeWidth={1.3} aria-hidden />
            <h3 className={dark ? '!text-white' : ''}>{title}</h3>
            <span aria-hidden className="mt-3 block h-0.5 w-10 bg-green" />
            <p className="mt-4 text-lg">{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function Values() {
  return (
    <section className="section bg-light">
      <div className="container-x">
        <SectionHeading eyebrow="What we stand for" title="JNS Values" center />
        <ul className="grid overflow-hidden rounded-xl border border-line bg-line gap-px sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value, i) => {
            const Icon = valueIcons[i]
            return (
              <li key={value.title} className="group bg-white p-7 transition-colors hover:bg-[#f9fcfe]">
                <span className="icon-tile mb-5"><Icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                <h3 className="!text-lg">{value.title}</h3>
                <p className="mt-2 text-sm">{value.text}</p>
                <span aria-hidden className="mt-5 block h-0.5 w-8 bg-green transition-transform duration-300 group-hover:scale-x-[2] origin-left" />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function Quality() {
  return (
    <section className="section">
      <div className="container-x grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <p className="eyebrow">Quality Assurance</p>
          <h2>Quality Is at the Heart of Everything We Do</h2>
          <p className="mt-5">We work with reputable manufacturers and follow strict quality control procedures to ensure our customers receive products that meet their specifications.</p>
        </Reveal>
        <Reveal delay={0.1} className="card border-t-4 !border-t-brand p-6 sm:p-8">
          <ul className="divide-y divide-line">
            {qualityPoints.map((point) => (
              <li key={point} className="flex items-center gap-3.5 py-3.5 font-semibold text-navy first:pt-0 last:pb-0">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-green/15 text-green-dark"><Check className="size-4" aria-hidden /></span>
                {point}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
