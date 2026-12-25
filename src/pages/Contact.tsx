import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { site, whatsappLink } from '../config/site'
import { useSeo } from '../hooks/useSeo'
import { isEmail, isPhone, type Errors } from '../utils/validators'
import FacilityImage from '../components/common/FacilityImage'
import PageHero from '../components/common/PageHero'
import { Input, Textarea } from '../components/forms/Field'
import { DemoNote, SubmitButton, SubmitError, Success } from '../components/forms/FormParts'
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

export default function Contact() {
  useSeo('Contact Us', 'Contact JNS Organics in Hyderabad by email, phone or WhatsApp for product information, pricing and supply solutions.')
  const form = useForm(initial, validate)
  const cards = [
    { Icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { Icon: Phone, label: 'Phone', value: site.phoneDisplay, href: site.phoneHref },
    { Icon: MessageCircle, label: 'WhatsApp', value: site.phoneDisplay, href: whatsappLink('Hello JNS Organics, I have a product enquiry.') },
  ]
  return (
    <>
      <PageHero crumb="Contact Us" title="Let's Discuss Your Chemical Requirements" text="Our experienced team is ready to help you find the right chemical intermediates and products for your business." aside={<FacilityImage priority className="aspect-[16/10]" />} />

      <section className="container-x py-10">
        <ul className="grid gap-5 md:grid-cols-3">
          {cards.map(({ Icon, label, value, href }) => (
            <li key={label}>
              <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card card-hover group flex h-full items-center gap-4 p-6">
                <span className="icon-tile transition-colors group-hover:bg-brand group-hover:text-white"><Icon className="size-6" aria-hidden /></span>
                <span className="min-w-0"><span className="block text-xs font-bold text-muted uppercase">{label}</span><span className="font-bold break-words text-navy">{value}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x grid items-start gap-8 pb-16 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-5">
          {site.addresses.map((a) => (
            <div key={a.label} className="card border-l-4 !border-l-brand p-6">
              <h2 className="flex items-center gap-2.5 !text-lg"><MapPin className="size-5 text-green-dark" aria-hidden />{site.legalName} — {a.label}</h2>
              <address className="mt-3 not-italic">{a.text}</address>
              {a.label === 'Registered Office' && (
                <p className="mt-3 text-sm font-semibold">
                  Phone: <a className="text-brand" href={site.phoneHref}>{site.phoneDisplay}</a><br />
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

        <div className="card border-t-4 !border-t-brand p-5 sm:p-8">
          <h2 className="!text-2xl">Send an Enquiry</h2>
          <p className="mt-1 mb-5 text-sm">Fields marked * are required.</p>
          {form.status === 'success' ? (
            <Success title="Enquiry submitted (demo)" onReset={form.reset} />
          ) : (
            <form noValidate onSubmit={form.submit} className="grid gap-4 sm:grid-cols-2">
              <fieldset disabled={form.status === 'sending'} className="contents">
                <div className="sm:col-span-2"><DemoNote /></div>
                <Input label="Full Name" required autoComplete="name" {...form.bind('fullName')} />
                <Input label="Email" type="email" required autoComplete="email" {...form.bind('email')} />
                <Input label="Phone Number" type="tel" required autoComplete="tel" {...form.bind('phone')} />
                <Input label="Company Name" autoComplete="organization" {...form.bind('company')} />
                <Input label="Subject" required className="sm:col-span-2" {...form.bind('subject')} />
                <Textarea label="Message" required rows={6} className="sm:col-span-2" {...form.bind('message')} />
                <div className="space-y-3 sm:col-span-2">
                  {form.status === 'error' && <SubmitError />}
                  <SubmitButton status={form.status} label="Submit Enquiry" />
                </div>
              </fieldset>
            </form>
          )}
        </div>
      </section>

      <section className="border-t border-line bg-light py-14">
        <div className="container-x">
          <h2 className="!text-2xl">Find Us</h2>
          <p className="mt-2 text-sm">Map pins are based on the written addresses and are approximate until the company confirms the exact locations.</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {site.addresses.map((a) => (
              <figure key={a.label} className="card overflow-hidden">
                <iframe title={`Map of the ${a.label}`} src={`https://www.google.com/maps?q=${encodeURIComponent(a.mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0" />
                <figcaption className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <strong className="text-navy">{a.label}</strong>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.mapQuery)}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-brand underline">Open in Google Maps</a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
