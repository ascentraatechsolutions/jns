import type { Metadata } from 'next'
import { site } from '../config/site'

export const HOME = {
  title: 'JNS Organics | Industrial & Specialty Chemical Supplier in Hyderabad',
  description: 'JNS Organics supplies industrial and specialty chemicals with reliable sourcing, competitive pricing and timely delivery.',
}

/** Title, description and sharing details for one page. */
export function pageMeta(title: string, description: string, path: string): Metadata {
  const home = path === '/'
  return {
    title: home ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: site.name, title: home ? title : `${title} | ${site.name}`, description, url: path, images: '/brand/og-image.png' },
  }
}
