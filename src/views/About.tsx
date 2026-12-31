'use client'

import { ArrowRight } from 'lucide-react'
import SmartLink from '../components/common/SmartLink'
import Editable from '../content/Editable'
import { iconFor, imageUrl, paragraphs, useSection, useSite } from '../content/store'
import CtaBand from '../components/common/CtaBand'
import FacilityImage from '../components/common/FacilityImage'
import PageHero from '../components/common/PageHero'
import Reveal from '../components/common/Reveal'
import SectionHeading from '../components/common/SectionHeading'
import { MissionVision, Process, Quality, Values } from '../components/common/CompanySections'

export default function About() {
  const site = useSite()
  const hero = useSection('about.hero')
  const overview = useSection('about.overview')
  const place = useSection('about.infrastructure')
  const supply = useSection('about.supply')
  const cta = useSection('about.cta')
  return (
    <>
      <Editable id="about.hero">
        <PageHero crumb="About Us" eyebrow={hero.eyebrow} model="fullerene" title={hero.title} text={hero.text} aside={<img src={imageUrl(hero.image)} alt="Chemists at work in a laboratory" fetchPriority="high" className="aspect-video w-full rounded-xl object-cover" />} />
      </Editable>
      <Editable id="about.overview">
      {overview.visible && (
        <section className="section wash">
          <div className="container-x">
            <SectionHeading eyebrow={overview.eyebrow} title={overview.title} />
            <div className="grid gap-6 text-lg md:grid-cols-2">{paragraphs(overview.text).map((p, i) => <p key={i}>{p}</p>)}</div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {(overview.items as { icon: string; title: string; text: string }[]).map((card, i) => {
                const Icon = iconFor(card.icon)
                return (
                  <Reveal as="li" delay={(i % 4) * 0.1} key={i}>
                    <div data-tilt className="card card-hover group h-full overflow-hidden p-7">
                      <span aria-hidden className="absolute -top-4 right-6 h-24 w-5 -skew-x-[33deg] bg-gradient-to-b from-brand/20 to-green/0" />
                      <span className="icon-tile mb-6 !size-14"><Icon className="size-7" strokeWidth={1.5} aria-hidden /></span>
                      <h3 className="!text-lg">{card.title}</h3>
                      <p className="mt-2 text-sm">{card.text}</p>
                    </div>
                  </Reveal>
                )
              })}
            </ul>
          </div>
        </section>
      )}
      </Editable>

      <Editable id="about.infrastructure">
      {place.visible && (
        <section className="section tint">
          <div className="container-x">
            <SectionHeading eyebrow={place.eyebrow} title={place.title} center>{place.text}</SectionHeading>
            <Reveal className="mx-auto max-w-5xl">
              {/* The original photograph has its own crop for phones. */}
              {place.image === '/images/facility-wide.webp' ? <FacilityImage className="aspect-[4/3]" /> : <img src={imageUrl(place.image)} alt={place.title} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lift" />}
            </Reveal>
          </div>
        </section>
      )}
      </Editable>

      <Editable id="about.supply">
      {supply.visible && (
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow={supply.eyebrow} title={supply.title}>{supply.text}</SectionHeading>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(supply.items as { title: string; text: string; link: string }[]).map((c, i) => (
              <li key={i}>
                <SmartLink to={c.link || '/products'} className="card card-hover group flex h-full flex-col p-7">
                  <h3 className="!text-lg">{c.title}</h3>
                  <p className="mt-2 mb-4 text-sm">{c.text}</p>
                  <span className="mt-auto flex items-center gap-1.5 text-sm font-bold text-brand">{supply.linkLabel} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
                </SmartLink>
              </li>
            ))}
            <li className="deep flex flex-col justify-center rounded-xl p-7 shadow-lift">
              <h3 className="!text-lg !text-white">{supply.customTitle}</h3>
              <p className="mt-2 mb-4 text-sm">{supply.customText}</p>
              <SmartLink to={supply.customButtonLink || site.phoneHref} className="btn btn-green btn-sm self-start">{supply.customButtonLabel}</SmartLink>
            </li>
          </ul>
        </div>
      </section>
      )}
      </Editable>

      <Editable id="shared.mission"><MissionVision /></Editable>
      <Editable id="shared.values"><Values /></Editable>
      <Editable id="shared.quality"><Quality /></Editable>
      <Editable id="shared.process"><Process /></Editable>
      <Editable id="about.cta">
        {cta.visible && <CtaBand title={cta.title} primary={{ label: cta.primaryLabel, to: cta.primaryLink || '/contact' }} />}
      </Editable>
    </>
  )
}
