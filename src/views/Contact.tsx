'use client'

import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { api } from '../data/api'
import Editable from '../content/Editable'
import { imageUrl, useSection, useSite } from '../content/store'
import { isEmail, isPhone, type Errors } from '../utils/validators'
import PageHero from '../components/common/PageHero'
import { Input, Textarea } from '../components/forms/Field'
import { SubmitButton, SubmitError, Success } from '../components/forms/FormParts'
import { useForm } from '../components/forms/useForm'

const initial = { fullName: '', email: '', phone: '', company: '', subject: '', message: '' }

const validate = (v: typeof initial) => {
  const e: Errors<typeof initial> = {}
  if (!v.fullName.trim()) e.fullName = 'Enter your full name.'
  if (!isEmail(v.email)) e.email = 'Enter a valid email address.'
  if (!isPhone(v.phone)) e.phone = 'Enter a valid phone number (7–15 digits).'
  if (!v.subject.trim()) e.subject = 'Enter a subject.'
  if (!v.message.trim()) e.message = 'Enter your message.'
  return e
}

/** Only a Google Maps embed address is taken from the pasted code; anything else falls back to the search. */
const mapSource = (a: { mapQuery: string; mapEmbed?: string }) =>
  a.mapEmbed?.match(/https:\/\/www\.google\.com\/maps\/embed\?[^"'\s<>]+/)?.[0] ?? `https://www.google.com/maps?q=${encodeURIComponent(a.mapQuery)}&output=embed`

export default function Contact() {
  const form = useForm(initial, validate, (values) => api('/forms/contact', 'POST', values))
  const site = useSite()
  const hero = useSection('contact.hero')
  const enquiry = useSection('contact.form')
  const map = useSection('contact.map')
  const cards = [
    { Icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { Icon: Phone, label: 'Phone', value: site.phone, href: site.phoneHref },
    { Icon: MessageCircle, label: 'WhatsApp', value: site.phone, href: site.whatsappLink('Hello JNS Organics, I have a product enquiry.') },
  ]
  return (
    <>
      <Editable id="contact.hero">
        <PageHero crumb="Contact Us" eyebrow={hero.eyebrow} model="network" title={hero.title} text={hero.text} aside={<img src={imageUrl(hero.image)} alt="A desk with a telephone and chemical samples" fetchPriority="high" className="aspect-[3/2] w-full rounded-xl object-cover" />} />
      </Editable>

      <Editable id="contact.cards">
      <section className="container-x py-12">
        <ul className="grid gap-5 md:grid-cols-3">
          {cards.map(({ Icon, label, value, href }) => (
            <li key={label}>
              <a data-tilt href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card card-hover group flex h-full items-center gap-4 p-6">
                <span className="icon-tile transition-colors group-hover:bg-brand group-hover:text-white"><Icon className="size-6" aria-hidden /></span>
                <span className="min-w-0"><span className="block text-xs font-bold text-muted uppercase">{label}</span><span className="font-bold break-words text-navy">{value}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      </Editable>

      <section className="container-x grid items-start gap-8 pb-16 lg:grid-cols-[1fr_1.3fr]">
        <Editable id="contact.addresses">
        <div className="space-y-5">
          {site.addresses.map((a, i) => (
            <div key={i} className="card card-hover border-l-4 !border-l-brand p-6">
              <h2 className="flex items-center gap-2.5 !text-lg"><MapPin className="size-5 text-green-dark" aria-hidden />{site.legalName} — {a.label}</h2>
              <address className="mt-3 not-italic">{a.text}</address>
              {i === site.addresses.length - 1 && (
                <p className="mt-3 text-sm font-semibold">
                  Phone: <a className="text-brand" href={site.phoneHref}>{site.phone}</a><br />
                  Email: <a className="text-brand" href={`mailto:${site.email}`}>{site.email}</a>
                </p>
              )}
            </div>
          ))}
          <div className="card p-6">
            <h2 className="flex items-center gap-2.5 !text-lg"><Clock className="size-5 text-green-dark" aria-hidden />Business Hours</h2>
            <dl className="mt-3 divide-y divide-line">
              {site.hours.map((h) => (
                <div key={h.days} className="flex flex-wrap justify-between gap-x-4 py-2"><dt>{h.days}</dt><dd className="font-bold text-navy">{h.time}</dd></div>
              ))}
            </dl>
          </div>
        </div>
        </Editable>

        <div className="card border-t-4 !border-t-brand p-5 sm:p-8">
          <h2 className="!text-2xl">{enquiry.title}</h2>
          <p className="mt-1 mb-5 text-sm">Fields marked * are required.</p>
          {form.status === 'success' ? (
            <Success title="Enquiry sent" onReset={form.reset} />
          ) : (
            <form noValidate onSubmit={form.submit} className="grid gap-4 sm:grid-cols-2">
              <fieldset disabled={form.status === 'sending'} className="contents">
                <Input label="Full Name" required autoComplete="name" {...form.bind('fullName')} />
                <Input label="Email" type="email" required autoComplete="email" {...form.bind('email')} />
                <Input label="Phone Number" type="tel" required autoComplete="tel" {...form.bind('phone')} />
                <Input label="Company Name" autoComplete="organization" {...form.bind('company')} />
                <Input label="Subject" required className="sm:col-span-2" {...form.bind('subject')} />
                <Textarea label="Message" required rows={6} className="sm:col-span-2" {...form.bind('message')} />
                <div className="space-y-3 sm:col-span-2">
                  {form.status === 'error' && <SubmitError message={form.failure} />}
                  <SubmitButton status={form.status} label={enquiry.submitLabel} />
                </div>
              </fieldset>
            </form>
          )}
        </div>
      </section>

      <Editable id="contact.map">
      {map.visible && <section className="tint py-16">
        <div className="container-x">
          <h2 className="!text-2xl">{map.title}</h2>
          {map.text && <p className="mt-2 text-sm">{map.text}</p>}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {site.addresses.map((a, i) => (
              <figure key={i} className="card overflow-hidden">
                <iframe title={`Map of the ${a.label}`} src={mapSource(a)} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="h-80 w-full border-0" />
                <figcaption className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <strong className="text-navy">{a.label}</strong>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.mapQuery)}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-brand underline">Open in Google Maps</a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>}
      </Editable>

    </>
  )
}
