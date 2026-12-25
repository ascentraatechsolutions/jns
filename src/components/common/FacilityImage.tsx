import { ImageOff } from 'lucide-react'
import { facilityImage, site } from '../../config/site'

/** Shows the real facility photo once configured, otherwise an honest placeholder. */
export default function FacilityImage({ className = '', priority = false }: { className?: string; priority?: boolean }) {
  if (facilityImage) {
    return (
      <picture>
        <source media="(max-width: 767px)" srcSet={facilityImage.mobile} />
        <img
          src={facilityImage.wide}
          width={facilityImage.width}
          height={facilityImage.height}
          alt={`The ${site.legalName} company building with its JNS Organics signboard`}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          className={`w-full rounded-2xl object-cover object-top shadow-lift ${className}`}
        />
      </picture>
    )
  }
  return (
    <div role="img" aria-label="Placeholder for the company building photograph, not yet supplied" className={`relative flex w-full flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-white via-light to-[#e2f1f8] p-8 text-center shadow-card ${className}`}>
      <svg aria-hidden className="absolute inset-0 size-full text-brand/10" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 300" fill="none" stroke="currentColor" strokeWidth="1.5">
        {[[40, 40], [320, 20], [360, 190], [10, 210], [250, 250]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y}l26 15v30l-26 15-26-15v-30zM${x + 26} ${y + 15}l26-15M${x - 26} ${y + 45}l-26 15`} />
        ))}
      </svg>
      <img src="/brand/jns-logo.png" alt="" width={720} height={305} className="relative w-3/5 max-w-72" />
      <p className="relative flex items-center gap-2 rounded-full border border-dashed border-brand/50 bg-white px-4 py-2 text-xs font-bold text-brand">
        <ImageOff className="size-4 shrink-0" aria-hidden />
        Facility photograph to be added
      </p>
    </div>
  )
}
