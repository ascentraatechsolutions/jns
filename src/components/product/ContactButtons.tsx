import { ArrowUpRight, Share2 } from 'lucide-react'
import { useSite } from '../../content/store'

const tile = 'group flex min-w-0 items-center gap-3 rounded-xl px-3.5 py-3 text-white transition duration-200 hover:-translate-y-0.5'
const badge = 'flex size-11 shrink-0 items-center justify-center rounded-full'
const arrow = 'ml-auto size-4 shrink-0 opacity-60 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'

/** The WhatsApp logo; the icon set has no brand marks. */
const WhatsApp = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15s-.77.97-.94 1.16c-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45c6.56 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.47-8.42" />
  </svg>
)

export default function ContactButtons({ help, share }: { help: string; share: string }) {
  const site = useSite()
  const number = site.whatsapp.replace(/\D/g, '')
  return (
    <div className="@container mt-auto p-4">
      <div className="grid gap-3 @md:grid-cols-2">
        <a href={help} target="_blank" rel="noreferrer" className={`${tile} bg-gradient-to-br from-[#0d8a5f] to-[#075c43] shadow-[0_14px_26px_-14px_rgb(11_110_79/0.9)]`}>
          <span className={`${badge} bg-white/15`}><WhatsApp /></span>
          <span className="min-w-0">
            <span className="block text-sm font-extrabold">Need help?</span>
            <span className="block text-xs text-white/85">WhatsApp {site.phone.replace(/\D/g, '') === number ? site.phone : `+${number}`}</span>
          </span>
          <ArrowUpRight className={arrow} aria-hidden />
        </a>
        <a href={share} target="_blank" rel="noreferrer" className={`${tile} bg-gradient-to-br from-[#12406e] to-[#08213d] shadow-[0_14px_26px_-14px_rgb(8_33_61/0.9)]`}>
          <span className={`${badge} bg-white/10`}><Share2 className="size-5" aria-hidden /></span>
          <span className="min-w-0">
            <span className="block text-sm font-extrabold">Share on WhatsApp</span>
            <span className="block text-xs text-white/80">Send these details</span>
          </span>
          <ArrowUpRight className={arrow} aria-hidden />
        </a>
      </div>
    </div>
  )
}
