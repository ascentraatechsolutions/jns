import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { site, whatsappLink } from '../../config/site'
import { mainNav, policyNav, productMenu } from '../../data/navigation'

const Title = ({ children }: { children: string }) => (
  <h2 className="mb-5 !text-xs !font-extrabold tracking-[0.14em] !text-white uppercase after:mt-3 after:block after:h-0.5 after:w-8 after:bg-green">{children}</h2>
)

const Column = ({ title, links }: { title: string; links: { label: string; to: string }[] }) => (
  <div>
    <Title>{title}</Title>
    <ul className="space-y-2.5">
      {links.map((l) => <li key={l.to}><Link to={l.to} className="inline-block transition duration-200 hover:translate-x-1 hover:text-white">{l.label}</Link></li>)}
    </ul>
  </div>
)

export default function Footer() {
  const contact = 'flex items-center gap-2.5 transition-colors hover:text-white'
  return (
    <footer className="bg-navy-deep text-sm text-white/70">
      <div aria-hidden className="h-1 bg-gradient-to-r from-brand to-green" />
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr_1.4fr]">
        <div>
          {/* The logo keeps its original colours, so it sits on a white panel. */}
          <Link to="/" className="inline-block rounded-lg bg-white px-4 py-3">
            <img src="/brand/jns-logo.png" alt={`${site.name} — home`} width={720} height={305} loading="lazy" className="h-14 w-auto" />
          </Link>
          <p className="mt-5 max-w-xs">A supplier and distributor of industrial and specialty chemicals, with reliable sourcing and timely delivery.</p>
          <ul className="mt-5 space-y-2.5 font-semibold">
            <li><a href={site.phoneHref} className={contact}><Phone className="size-4 text-green" aria-hidden />{site.phoneDisplay}</a></li>
            <li><a href={`mailto:${site.email}`} className={contact}><Mail className="size-4 text-green" aria-hidden />{site.email}</a></li>
            <li><a href={whatsappLink('Hello JNS Organics, I have a product enquiry.')} target="_blank" rel="noreferrer" className={contact}><MessageCircle className="size-4 text-green" aria-hidden />WhatsApp us</a></li>
          </ul>
        </div>
        <Column title="Quick Links" links={mainNav} />
        <Column title="Product Categories" links={productMenu.slice(1)} />
        <div>
          <Title>Our Locations</Title>
          <ul className="space-y-5">
            {site.addresses.map((a) => (
              <li key={a.label} className="flex gap-3">
                <MapPin className="mt-1 size-4 shrink-0 text-green" aria-hidden />
                <div><strong className="block text-white">{a.label}</strong><address className="mt-1 not-italic">{a.text}</address></div>
              </li>
            ))}
            <li className="flex gap-3">
              <Clock className="mt-1 size-4 shrink-0 text-green" aria-hidden />
              <div>{site.hours.map((h) => <p key={h.days}>{h.days}: <span className="whitespace-nowrap">{h.time}</span></p>)}</div>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 bg-black/20">
        <div className="container-x flex flex-col gap-3 py-5 text-xs md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName} All Rights Reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {policyNav.map((l) => <li key={l.to}><Link to={l.to} className="transition-colors hover:text-white">{l.label}</Link></li>)}
          </ul>
        </div>
      </div>
    </footer>
  )
}
