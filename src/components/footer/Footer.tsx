import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import Link from 'next/link'
import { useSection, useSite } from '../../content/store'
import { mainNav, policyNav, productMenu } from '../../data/navigation'

const Title = ({ children }: { children: string }) => (
  <h2 className="mb-5 !text-xs !font-extrabold tracking-[0.14em] !text-white uppercase after:mt-3 after:block after:h-0.5 after:w-8 after:bg-green">{children}</h2>
)

const Column = ({ title, links }: { title: string; links: { label: string; to: string }[] }) => (
  <div>
    <Title>{title}</Title>
    <ul className="space-y-2.5">
      {links.map((l) => <li key={l.to}><Link href={l.to} className="inline-block transition duration-200 hover:translate-x-1 hover:text-white">{l.label}</Link></li>)}
    </ul>
  </div>
)

/** Fixed to the bottom-right corner of every page. */
const FloatingWhatsApp = ({ href }: { href: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="floating-whatsapp">
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.23-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.42" />
    </svg>
  </a>
)

export default function Footer() {
  const site = useSite()
  const texts = useSection('site.header')
  const contact = 'flex items-center gap-2.5 transition-colors hover:text-white'
  return (
    <>
      <footer className="deep text-sm !text-white/70">
        <div aria-hidden className="h-1 bg-gradient-to-r from-brand via-cyan to-green" />
        <div aria-hidden className="slants -z-10"><i /><i /><i /></div>
        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr_1.4fr]">
          <div>
            {/* The logo keeps its original colours, so it sits on a white panel. */}
            <Link href="/" className="inline-block rounded-lg bg-white px-4 py-3">
              <img src={site.logo} alt={`${site.name} — home`} width={720} height={305} loading="lazy" className="h-14 w-auto" />
            </Link>
            <p className="mt-5 max-w-xs">{texts.footerText}</p>
            <ul className="mt-5 space-y-2.5 font-semibold">
              <li><a href={site.phoneHref} className={contact}><Phone className="size-4 text-green" aria-hidden />{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`} className={contact}><Mail className="size-4 text-green" aria-hidden />{site.email}</a></li>
              <li><a href={site.whatsappLink('Hello JNS Organics, I have a product enquiry.')} target="_blank" rel="noreferrer" className={contact}><MessageCircle className="size-4 text-green" aria-hidden />WhatsApp us</a></li>
            </ul>
          </div>
          <Column title="Quick Links" links={mainNav} />
          <Column title="Product Categories" links={productMenu.slice(1)} />
          <div>
            <Title>Our Locations</Title>
            <ul className="space-y-5">
              {site.addresses.map((a, i) => (
                <li key={i} className="flex gap-3">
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
          <div className="container-x flex flex-col gap-3 pt-5 pb-24 text-xs min-[1440px]:pb-5 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} {site.legalName} All Rights Reserved.</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 pr-20 md:pr-0">
              {policyNav.map((l) => <li key={l.to}><Link href={l.to} className="transition-colors hover:text-white">{l.label}</Link></li>)}
            </ul>
          </div>
        </div>
      </footer>
      <FloatingWhatsApp href={site.whatsappLink(texts.whatsappMessage)} />
    </>
  )
}
