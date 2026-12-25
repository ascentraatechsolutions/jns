export interface ResponsiveImage {
  /** Path under /public, e.g. '/images/facility-wide.webp' */
  wide: string
  /** Mobile crop that keeps the signboard visible */
  mobile: string
  width: number
  height: number
}

/**
 * Company building photograph with the retouched signboard, produced by
 * `npm run facility`. Set to null to show the placeholder instead.
 */
export const facilityImage: ResponsiveImage | null = {
  wide: '/images/facility-wide.webp',
  mobile: '/images/facility-mobile.webp',
  width: 1920,
  height: 1440,
}

export const site = {
  name: 'JNS Organics',
  legalName: 'JNS Organics Pvt. Ltd.',
  /** Used for canonical and Open Graph URLs. Confirm the production domain. */
  url: 'https://www.jnsorganics.com',
  email: 'info@jnsorganics.com',
  phoneDisplay: '+91 63030 79026',
  phoneHref: 'tel:+916303079026',
  whatsappNumber: '916303079026',
  tagline: 'Your Bridge to Resilient Chemical Supply Chains',
  hours: [
    { days: 'Monday – Saturday', time: '9:00 AM – 6:00 PM' },
    { days: 'Sunday', time: '9:00 AM – 1:00 PM' },
  ],
  addresses: [
    {
      label: 'Company Address',
      text: 'Shed no. 31, 32, Sy No. 125 part, Road no. 10, Mallapur, Uppal (M), Hyderabad, Medchal-Malkajgiri, Telangana 500076.',
      mapQuery: 'Road No. 10, Mallapur, Uppal, Hyderabad, Telangana 500076',
    },
    {
      label: 'Registered Office',
      text: 'Plot no. 175, East phase, Surya Nagar Colony, Annojiguda, Majarguda, Pocharam, Hyderabad, Telangana 501301.',
      mapQuery: 'Surya Nagar Colony, Annojiguda, Pocharam, Hyderabad, Telangana 501301',
    },
  ],
} as const

export const whatsappLink = (message: string) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`
