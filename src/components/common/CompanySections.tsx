import { Check, Eye, Target } from 'lucide-react'
import { iconFor, imageUrl, useSection } from '../../content/store'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export function Process() {
  const s = useSection('shared.process')
  if (!s.visible) return null
  return (
    <section className="section tint">
      <div className="container-x">
        <SectionHeading eyebrow={s.eyebrow} title={s.title} center />
        <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(s.items as { icon: string; text: string }[]).map((step, i) => {
            const Icon = iconFor(step.icon)
            return (
              <Reveal as="li" key={i} delay={(i % 3) * 0.1}>
                <div data-tilt className="card card-hover group flex h-full flex-col p-6">
                  <span aria-hidden className="absolute top-3 right-5 bg-gradient-to-br from-brand/25 to-green/30 bg-clip-text text-6xl font-extrabold text-transparent">{String(i + 1).padStart(2, '0')}</span>
                  <span className="icon-tile !size-14"><Icon className="size-7" strokeWidth={1.5} aria-hidden /></span>
                  <p className="mt-6 text-lg font-extrabold text-navy">{step.text}</p>
                  <span aria-hidden className="slant-rule mt-5 !h-1 !w-12 transition-[width] duration-300 group-hover:!w-28" />
                </div>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export function MissionVision() {
  const s = useSection('shared.mission')
  if (!s.visible) return null
  return (
    <section className="section wash">
      <div className="container-x grid gap-6 md:grid-cols-2">
        {[
          { title: s.missionTitle, text: s.mission, Icon: Target, bg: 'linear-gradient(145deg,#041a33,#064a86)' },
          { title: s.visionTitle, text: s.vision, Icon: Eye, bg: 'linear-gradient(145deg,#065f8f,#3f6d17)' },
        ].map(({ title, text, Icon, bg }, i) => (
          <Reveal key={i} delay={i * 0.12} className="h-full">
            <div data-tilt className="card-hover group h-full overflow-hidden rounded-2xl p-8 text-white/90 shadow-lift sm:p-12" style={{ background: bg }}>
              <Icon aria-hidden className="absolute -right-8 -bottom-8 size-52 text-white/[0.08] transition duration-500 group-hover:scale-110 group-hover:-rotate-6" strokeWidth={0.8} />
              <span className="mb-7 flex size-14 items-center justify-center rounded-xl border border-white/25 bg-white/10"><Icon className="size-7 text-[#b7e07a]" strokeWidth={1.5} aria-hidden /></span>
              <h3 className="!text-2xl !text-white">{title}</h3>
              <span aria-hidden className="slant-rule mt-4 !h-1 !w-14" />
              <p className="relative mt-5 text-lg">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function Values() {
  const s = useSection('shared.values')
  if (!s.visible) return null
  return (
    <section className="section deep">
      <div aria-hidden className="slants"><i /><i /><i /></div>
      <div className="container-x relative">
        <SectionHeading eyebrow={s.eyebrow} title={s.title} center light />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(s.items as { icon: string; title: string; text: string }[]).map((value, i) => {
            const Icon = iconFor(value.icon)
            return (
              <Reveal as="li" key={i} delay={i * 0.1}>
                <div data-tilt className="glass group h-full p-7">
                  <span className="icon-tile mb-6 !size-14"><Icon className="size-7" strokeWidth={1.5} aria-hidden /></span>
                  <h3 className="!text-xl !text-white">{value.title}</h3>
                  <p className="mt-3 text-sm">{value.text}</p>
                </div>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function Quality() {
  const s = useSection('shared.quality')
  if (!s.visible) return null
  return (
    <section className="section wash">
      <div className="container-x grid gap-12 lg:grid-cols-2">
        <Reveal className="flex min-w-0 flex-col">
          <p className="eyebrow self-start">{s.eyebrow}</p>
          <h2>{s.title}</h2>
          <p className="mt-5 text-lg">{s.text}</p>
          <img src={imageUrl(s.image)} alt="Our team running a quality check" loading="lazy" className="mt-8 aspect-[2080/724] w-full rounded-2xl object-cover shadow-lift xl:aspect-auto xl:min-h-0 xl:flex-1 xl:basis-0" />
        </Reveal>
        <ul className="flex flex-col gap-4">
          {(s.items as { text: string }[]).map((point, i) => (
            <Reveal as="li" key={i} delay={i * 0.08} className="flex-1">
              <div className="card card-hover group flex h-full items-center gap-4 p-4 text-lg font-bold text-navy">
                <span className="icon-tile !size-11"><Check className="size-5" aria-hidden /></span>
                {point.text}
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
