// Everything the dashboard can edit, with the original wording and pictures as defaults.
// The server imports this file too (to validate what is saved), so it must stay free of
// React and image imports. Pictures are named "asset:<file in src/assets, without extension>".
import { categories } from '../data/categories.ts'
import { about, mission, processSteps, qualityPoints, reasons, values, vision } from '../data/company.ts'
import { faqs } from '../data/faqs.ts'
import { policies } from '../data/policies.ts'

export type FieldType = 'text' | 'textarea' | 'image' | 'icon' | 'list' | 'boolean' | 'select' | 'link'

export interface Field {
  name: string
  label: string
  type: FieldType
  help?: string
  /** For pictures that may be left out. */
  removable?: boolean
  /** For lists: the fields of each entry. */
  fields?: Field[]
  /** For selects. */
  options?: { value: string; label: string }[]
  /** For lists: what one entry is called. */
  item?: string
}

export interface Section {
  key: string
  label: string
  fields: Field[]
  defaults: Record<string, unknown>
  /** Other sections whose content shows inside this one, edited from the same window. */
  related?: { key: string; fields?: string[] }[]
}

export interface Page {
  id: string
  label: string
  path?: string
  sections: Section[]
}

export const ICONS = ['shield-check', 'network', 'package', 'truck', 'layers', 'badge-percent', 'clock', 'headphones', 'handshake', 'flask', 'file-check', 'check', 'badge-check', 'timer', 'gem', 'clipboard-list', 'package-search', 'target', 'eye'] as const

const text = (name: string, label: string, help?: string): Field => ({ name, label, type: 'text', help })
const area = (name: string, label: string, help?: string): Field => ({ name, label, type: 'textarea', help })
const image = (name: string, label: string, help?: string): Field => ({ name, label, type: 'image', help })
const link = (name: string, label: string, help = 'A page such as /contact, or a full address starting with https://, mailto: or tel:.'): Field => ({ name, label, type: 'link', help })
const icon: Field = { name: 'icon', label: 'Icon', type: 'icon' }
const list = (name: string, label: string, item: string, fields: Field[]): Field => ({ name, label, type: 'list', item, fields })

const eyebrow = text('eyebrow', 'Small label above the heading')
const title = text('title', 'Heading')
const heroTitle = text('title', 'Heading', 'Put *stars* around words to show them in colour.')
const paragraphs = (name = 'text', label = 'Text') => area(name, label, 'Leave an empty line between paragraphs.')
const zip = <T,>(items: T[], icons: string[], make: (item: T, icon: string) => object) => items.map((x, i) => make(x, icons[i % icons.length]))

const section = (key: string, label: string, fields: Field[], defaults: Record<string, unknown>, related?: Section['related']): Section => ({ key, label, fields, defaults, related })
const hero = (key: string, defaults: Record<string, unknown>, extra: Field[] = []) => section(key, 'Top banner', [eyebrow, heroTitle, area('text', 'Text'), ...extra], defaults)

const reasonIcons = ['layers', 'network', 'badge-percent', 'clock', 'headphones', 'package', 'handshake', 'shield-check']
const valueIcons = ['handshake', 'badge-check', 'timer', 'gem']
const stepIcons = ['clipboard-list', 'package-search', 'shield-check', 'file-check', 'truck', 'headphones']
const categoryOptions = [
  { value: 'industrial', label: 'Industrial Chemicals' },
  { value: 'organic', label: 'Organic Chemicals' },
  { value: 'inorganic', label: 'Inorganic Chemicals' },
  { value: 'organic,inorganic', label: 'Organic and Inorganic' },
  { value: 'metal-catalysts', label: 'Metal Catalysts' },
  { value: 'specialty', label: 'Specialty Chemicals' },
]

const home: Page = {
  id: 'home',
  label: 'Home page',
  path: '/',
  sections: [
    hero(
      'home.hero',
      {
        eyebrow: 'JNS Organics Pvt. Ltd.',
        title: 'Your Bridge to *Resilient Chemical* Supply Chains',
        text: 'Navigating global market volatility with precision, reliability, and technical expertise. We simplify chemical procurement for businesses of all sizes.',
        image: 'asset:hero-lab',
        primaryLabel: 'Explore Our Products',
        secondaryLabel: 'Request a Quote',
        primaryLink: '/products',
        secondaryLink: '',
        stats: [{ number: '5', label: 'Product categories' }, { number: '6', label: 'Step supply process' }, { number: '2', label: 'Hyderabad locations' }],
      },
      [
        image('image', 'Banner picture', 'About 1400 × 1100. Keep the left side plain so the text stays readable.'),
        text('primaryLabel', 'First button'),
        link('primaryLink', 'First button link'),
        text('secondaryLabel', 'Second button'),
        link('secondaryLink', 'Second button link', 'Leave empty to call your phone number.'),
        list('stats', 'Numbers under the buttons', 'number', [text('number', 'Number'), text('label', 'Label')]),
      ],
    ),
    section('home.highlights', 'Highlight cards', [list('items', 'Cards', 'card', [icon, title, text('text', 'Text')])], {
      items: [
        { icon: 'shield-check', title: 'Quality-focused sourcing', text: 'Products checked against your specifications.' },
        { icon: 'network', title: 'Trusted supplier network', text: 'Reputable manufacturers and suppliers.' },
        { icon: 'package', title: 'Flexible packaging', text: 'For both bulk and small-volume needs.' },
        { icon: 'truck', title: 'Reliable delivery', text: 'Logistics and documentation managed for you.' },
      ],
    }),
    section('home.ticker', 'Moving product names strip', [], {}),
    section(
      'home.about',
      'About JNS Organics',
      [eyebrow, title, paragraphs(), image('image', 'Picture', 'Wide picture, about 1600 × 725.'), list('points', 'Cards under the picture', 'card', [icon, text('text', 'Text')]), text('buttonLabel', 'Button'), link('buttonLink', 'Button link')],
      {
        buttonLink: '/about',
        eyebrow: 'About JNS Organics',
        title: 'Connecting Businesses with Reliable Chemical Solutions',
        text: about.join('\n\n'),
        image: 'asset:about-team',
        buttonLabel: 'Explore Our Company',
        points: [
          { icon: 'flask', text: 'Industrial and specialty chemicals' },
          { icon: 'handshake', text: 'Trusted manufacturers and suppliers' },
          { icon: 'package', text: 'Bulk and small-volume supply' },
          { icon: 'file-check', text: 'Documentation and logistics support' },
        ],
      },
    ),
    section(
      'home.categories',
      'Product category cards',
      [eyebrow, title, area('text', 'Text'), list('items', 'Cards', 'card', [image('image', 'Picture', 'About 800 × 650.'), title, text('text', 'Text'), { name: 'category', label: 'Opens these products', type: 'select', options: categoryOptions }]), text('linkLabel', 'Link text on each card')],
      {
        linkLabel: 'Explore Products',
        eyebrow: 'What we supply',
        title: 'Our Product Categories',
        text: 'Available in various packaging sizes to meet both bulk and small-volume requirements.',
        items: [
          { image: 'asset:category-industrial', title: 'Industrial Chemicals', text: 'Acids, alkalis, solvents and process chemicals for manufacturing.', category: 'industrial' },
          { image: 'asset:category-organic', title: 'Organic and Inorganic Chemicals', text: 'Solvents, reagents, salts and building blocks.', category: 'organic,inorganic' },
          { image: 'asset:category-catalysts', title: 'Metal Catalysts', text: 'Palladium, nickel, copper and other metal catalysts.', category: 'metal-catalysts' },
          { image: 'asset:category-specialty', title: 'Specialty Chemicals', text: 'Ligands, coupling reagents and application-specific chemicals.', category: 'specialty' },
        ],
      },
    ),
    section('home.why', 'Why choose us', [eyebrow, title, list('items', 'Cards', 'card', [icon, text('text', 'Text')])], {
      eyebrow: 'The JNS difference',
      title: 'Why Choose JNS Organics?',
      items: zip(reasons, reasonIcons, (t, i) => ({ icon: i, text: t })),
    }),
    section('home.catalogue', 'Featured products', [eyebrow, title, area('text', 'Text', 'To choose which products appear, open Products and tick “Show on home page”.'), text('buttonLabel', 'Button')], {
      eyebrow: 'Product catalogue',
      title: 'Explore Our Products',
      text: 'A selection from our catalogue of industrial and specialty chemicals.',
      buttonLabel: 'View All Products',
    }),
    section('home.clients', 'Client logos', [eyebrow, title, area('text', 'Text'), list('logos', 'Logos', 'logo', [image('image', 'Logo'), text('name', 'Company name')])], {
      eyebrow: 'Our clients',
      title: 'Companies We Work With',
      text: 'Organisations that source their chemicals through JNS Organics.',
      logos: [
        ['acura-life-sciences', 'Acura Life Sciences'],
        ['btc-pharm', 'BTC Pharm'],
        ['density-pharmachem', 'Density Pharmachem'],
        ['dr-ns-labs', 'Dr NS Labs'],
        ['innovirbio', 'Innovirbio'],
        ['syngene', 'Syngene'],
        ['virasath-laboratories', 'Virasath Laboratories'],
      ].map(([file, name]) => ({ image: `asset:clients/${file}`, name })),
    }),
    section('home.faq', 'Frequently asked questions', [eyebrow, title, list('items', 'Questions', 'question', [text('q', 'Question'), area('a', 'Answer')]), text('helpText', 'Line under the heading'), text('linkLabel', 'Link text'), link('linkUrl', 'Link')], {
      helpText: 'Something else?',
      linkLabel: 'Ask our team',
      linkUrl: '/contact',
      eyebrow: 'FAQ',
      title: 'Frequently Asked Questions',
      items: faqs,
    }),
    section('home.contact', 'Get in touch', [eyebrow, title], { eyebrow: 'Reach us', title: 'Get in Touch' }, [{ key: 'site.details', fields: ['email', 'phone', 'whatsapp', 'addresses'] }]),
    section('home.cta', 'Closing banner', [title, area('text', 'Text'), text('primaryLabel', 'First button'), link('primaryLink', 'First button link'), text('secondaryLabel', 'Second button'), link('secondaryLink', 'Second button link')], {
      primaryLink: '/contact',
      secondaryLink: '/products',
      title: 'Looking for a Reliable Chemical Supply Partner?',
      text: 'Connect with JNS Organics to discuss your product requirements and customized supply solutions.',
      primaryLabel: 'Contact Our Team',
      secondaryLabel: 'Explore Products',
    }, [{ key: 'shared.network' }]),
  ],
}

const shared: Page = {
  id: 'shared',
  label: 'Shared sections',
  sections: [
    section('shared.process', 'Our process (Home and About)', [eyebrow, title, list('items', 'Steps', 'step', [icon, text('text', 'Text')])], {
      eyebrow: 'How we work',
      title: 'Our Process',
      items: zip(processSteps, stepIcons, (t, i) => ({ icon: i, text: t })),
    }),
    section('shared.quality', 'Quality assurance (Home and About)', [eyebrow, title, area('text', 'Text'), image('image', 'Picture', 'Wide picture, about 2000 × 700.'), list('items', 'Checklist', 'point', [text('text', 'Text')])], {
      eyebrow: 'Quality Assurance',
      title: 'Quality Is at the Heart of Everything We Do',
      text: 'We work with reputable manufacturers and follow strict quality control procedures to ensure our customers receive products that meet their specifications.',
      image: 'asset:quality-team',
      items: qualityPoints.map((t) => ({ text: t })),
    }),
    section('shared.mission', 'Mission and vision (Home and About)', [text('missionTitle', 'First heading'), area('mission', 'First text'), text('visionTitle', 'Second heading'), area('vision', 'Second text')], {
      missionTitle: 'Our Mission',
      mission,
      visionTitle: 'Our Vision',
      vision,
    }),
    section('shared.values', 'Values (Home, About and Careers)', [eyebrow, title, list('items', 'Cards', 'value', [icon, title, text('text', 'Text')])], {
      eyebrow: 'What we stand for',
      title: 'JNS Values',
      items: zip(values, valueIcons, (v, i) => ({ icon: i, ...v })),
    }),
    section(
      'shared.network',
      'Animation in the closing banner',
      [eyebrow, text('first', 'First stage'), text('second', 'Second stage'), text('third', 'Third stage'), text('fourth', 'Fourth stage')],
      { eyebrow: 'Partner with us', first: 'Sourcing', second: 'Quality check', third: 'Documentation', fourth: 'Delivery' },
    ),
  ],
}

const aboutPage: Page = {
  id: 'about',
  label: 'About Us page',
  path: '/about',
  sections: [
    hero('about.hero', { eyebrow: 'Who we are', title: 'Building Reliable *Chemical Supply* Partnerships', text: 'A supplier and distributor of industrial and specialty chemicals, based in Hyderabad.', image: 'asset:about-hero-lab' }, [
      image('image', 'Banner picture', 'About 1600 × 900.'),
    ]),
    section('about.overview', 'Who we are', [eyebrow, title, paragraphs(), list('items', 'Cards', 'card', [icon, title, area('text', 'Text')])], {
      eyebrow: 'Company overview',
      title: 'Who We Are',
      text: about.join('\n\n'),
      items: [
        { icon: 'truck', title: 'Business activities', text: 'Supply and distribution of industrial and specialty chemicals, including support for international trade with documentation and logistics coordination.' },
        { icon: 'network', title: 'Supplier network', text: 'A strong network of trusted manufacturers and suppliers.' },
        { icon: 'package-search', title: 'Product sourcing', text: 'Our procurement team sources products based on customer specifications, in bulk or small volumes.' },
        { icon: 'headphones', title: 'Customer support', text: 'Technical product support, and ongoing assistance after delivery.' },
      ],
    }),
    section('about.infrastructure', 'Company infrastructure', [eyebrow, title, area('text', 'Text'), image('image', 'Picture', 'About 1600 × 1200.')], {
      eyebrow: 'Our presence',
      title: 'Company Infrastructure',
      text: 'Our company address is in Mallapur, Uppal, Hyderabad, with a registered office in Pocharam.',
      image: '/images/facility-wide.webp',
    }),
    section('about.supply', 'What we supply', [eyebrow, title, area('text', 'Text'), list('items', 'Cards', 'card', [title, text('text', 'Text'), link('link', 'Link')]), text('linkLabel', 'Link text on each card'), text('customTitle', 'Last card heading'), area('customText', 'Last card text'), text('customButtonLabel', 'Last card button'), link('customButtonLink', 'Last card button link', 'Leave empty to call your phone number.')], {
      items: categories.map((c) => ({ title: c.name, text: c.short, link: `/products?category=${c.id}` })),
      linkLabel: 'View products',
      customButtonLabel: 'Request a Quote',
      customButtonLink: '',
      eyebrow: 'Products and services',
      title: 'What We Supply',
      text: 'Sourcing, supply, documentation and logistics coordination across these product groups.',
      customTitle: 'Custom sourcing',
      customText: 'Tell us your specification and our procurement team will look for it.',
    }),
    section('about.cta', 'Closing banner', [title, text('primaryLabel', 'Button'), link('primaryLink', 'Button link')], { title: "Let's Build a Reliable Supply Partnership", primaryLabel: 'Contact Us', primaryLink: '/contact' }, [{ key: 'shared.network' }]),
  ],
}

const productsPage: Page = {
  id: 'products',
  label: 'Products page',
  path: '/products',
  sections: [
    hero('products.hero', { eyebrow: 'A–Z catalogue', title: 'Explore Our *Chemical Products*', text: 'Industrial, organic, inorganic, catalyst and specialty chemicals. Pick a letter or search by name, CAS number or product code.', image: 'asset:products-range' }, [
      image('image', 'Banner picture', 'About 1600 × 900, plain on the left.'),
    ]),
  ],
}

const careers: Page = {
  id: 'careers',
  label: 'Careers page',
  path: '/careers',
  sections: [
    hero('careers.hero', { eyebrow: 'Join the team', title: 'Build Your Career with *JNS Organics*', text: 'Be part of a team focused on reliable chemical sourcing, customer relationships and business excellence.', image: 'asset:careers-team', buttonLabel: 'Share your profile', buttonLink: '' }, [
      image('image', 'Banner picture', 'About 1600 × 900.'),
      text('buttonLabel', 'Button'),
      link('buttonLink', 'Button link', 'Leave empty to jump to the application form.'),
    ]),
    section('careers.culture', 'Why work with us', [eyebrow, title], { eyebrow: 'Our culture', title: 'Why Work With Us?' }, [{ key: 'shared.values', fields: ['items'] }]),
    section(
      'careers.openings',
      'Current openings',
      [eyebrow, title, list('jobs', 'Job openings', 'job', [title, text('department', 'Department'), text('type', 'Type', 'For example: Full time'), text('location', 'Location'), area('description', 'Description')]), area('empty', 'Message when there are no openings'), text('applyLabel', 'Button on each job')],
      { eyebrow: 'Join us', title: 'Current Openings', applyLabel: 'Apply Now', jobs: [], empty: 'No current openings listed. Please share your profile for future opportunities.' },
    ),
    section('careers.application', 'Application form', [eyebrow, title, area('text', 'Text'), list('steps', 'Steps', 'step', [text('text', 'Text')]), text('submitLabel', 'Send button')], {
      submitLabel: 'Submit Application',
      eyebrow: 'General application',
      title: 'Send Us Your Profile',
      text: 'Tell us about your experience and the kind of role you are looking for.',
      steps: [{ text: 'Fill in your details and the position that interests you.' }, { text: 'Attach your resume as a PDF, DOC or DOCX file of up to 5 MB.' }, { text: 'Add a short message and submit.' }],
    }),
  ],
}

const contactPage: Page = {
  id: 'contact',
  label: 'Contact Us page',
  path: '/contact',
  sections: [
    hero('contact.hero', { eyebrow: 'Get in touch', title: "Let's Discuss Your *Chemical Requirements*", text: 'Our experienced team is ready to help you find the right chemical intermediates and products for your business.', image: 'asset:contact-desk' }, [
      image('image', 'Banner picture', 'About 1500 × 1000.'),
    ]),
    section('contact.form', 'Enquiry form', [title, text('submitLabel', 'Send button')], { title: 'Send an Enquiry', submitLabel: 'Submit Enquiry' }),
    section('contact.cards', 'Email, phone and WhatsApp', [], {}, [{ key: 'site.details', fields: ['email', 'phone', 'whatsapp'] }]),
    section('contact.addresses', 'Addresses and business hours', [], {}, [{ key: 'site.details', fields: ['addresses', 'hours'] }]),
    section('contact.map', 'Maps', [title, area('text', 'Note under the heading')], { title: 'Find Us', text: '' }, [{ key: 'site.details', fields: ['addresses'] }]),
  ],
}

const policyPaths = { privacy: '/privacy-policy', terms: '/terms-and-conditions', refund: '/refund-policy', shipping: '/shipping-policy' }

/** One dashboard entry for each policy page. */
const policyPages: Page[] = (Object.keys(policyPaths) as (keyof typeof policyPaths)[]).map((id) => {
  const p = policies[id]
  return {
    id,
    label: p.title,
    path: policyPaths[id],
    sections: [
      section(
        `policy.${id}`,
        'Page text',
        [title, image('image', 'Banner picture', 'Wide picture, about 1600 × 900. Keep the left side plain so the heading stays readable.'), list('sections', 'Sections', 'section', [text('heading', 'Heading'), paragraphs('body', 'Text')])],
        { title: p.title, image: `asset:policy-${id}`, sections: p.sections.map(([heading, body]) => ({ heading, body: body.join('\n\n') })) },
      ),
    ],
  }
})

const settings: Page = {
  id: 'settings',
  label: 'Site settings',
  sections: [
    section(
      'site.details',
      'Company and contact details',
      [
        text('name', 'Company name'),
        text('legalName', 'Legal name'),
        image('logo', 'Logo', 'A wide logo on a white or transparent background.'),
        text('email', 'Email address'),
        text('phone', 'Phone number', 'Include the country code, for example +91 63030 79026. Every “Request a Quote” button calls it.'),
        text('whatsapp', 'WhatsApp number', 'Digits only, with the country code.'),
        text('tagline', 'Tagline in the top bar'),
        list('addresses', 'Addresses', 'address', [text('label', 'Name'), area('text', 'Address'), text('mapQuery', 'Map search', 'What the “Open in Google Maps” link looks up.'), area('mapEmbed', 'Map embed code', 'In Google Maps choose Share, then “Embed a map”, and paste the code here. Left empty, the map search above is shown.')]),
        list('hours', 'Business hours', 'row', [text('days', 'Days'), text('time', 'Time')]),
      ],
      {
        name: 'JNS Organics',
        legalName: 'JNS Organics Pvt. Ltd.',
        logo: '/brand/jns-logo.png',
        email: 'info@jnsorganics.com',
        phone: '+91 63030 79026',
        whatsapp: '916303079026',
        tagline: 'Your Bridge to Resilient Chemical Supply Chains',
        addresses: [
          { label: 'Company Address', text: 'Shed no. 31, 32, Sy No. 125 part, Road no. 10, Mallapur, Uppal (M), Hyderabad, Medchal-Malkajgiri, Telangana 500076.', mapQuery: 'Road No. 10, Mallapur, Uppal, Hyderabad, Telangana 500076', mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.640371243387!2d78.56146217516572!3d17.42903808346555!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb9eaa5c005df7%3A0xfb6f083ee9878f95!2sAragen%20Life%20Sciences!5e0!3m2!1sen!2sin!4v1798702178882!5m2!1sen!2sin' },
          { label: 'Registered Office', text: 'Plot no. 175, East phase, Surya Nagar Colony, Annojiguda, Majarguda, Pocharam, Hyderabad, Telangana 501301.', mapQuery: 'Surya Nagar Colony, Annojiguda, Pocharam, Hyderabad, Telangana 501301', mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15226.56122913232!2d78.66515615!3d17.42904115!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb75ff60f14b79%3A0x7c4e7347c48e7547!2sAnnojiguda%2C%20Hyderabad%2C%20Telangana%20500088!5e0!3m2!1sen!2sin!4v1798710487924!5m2!1sen!2sin' },
        ],
        hours: [{ days: 'Monday – Saturday', time: '9:00 AM – 6:00 PM' }, { days: 'Sunday', time: '9:00 AM – 1:00 PM' }],
      },
    ),
    section(
      'site.header',
      'Header, footer and WhatsApp button',
      [text('quoteLabel', 'Header button'), area('footerText', 'Text under the footer logo'), area('whatsappMessage', 'Message typed in by the floating WhatsApp button')],
      {
        quoteLabel: 'Request a Quote',
        footerText: 'A supplier and distributor of industrial and specialty chemicals, with reliable sourcing and timely delivery.',
        whatsappMessage:
          'Hello JNS Organics Team,\n\nI visited your website and am interested in your chemical products and services.\n\nKindly share your product catalogue, pricing details, and information about your available services.\n\nI look forward to hearing from you.\n\nThank you.',
      },
    ),
    section('site.notfound', '“Page not found” page', [title, area('text', 'Text')], { title: 'We could not find that page', text: 'The link may be out of date, or the product may have been renamed.' }),
  ],
}

const menu = [home, aboutPage, productsPage, careers, contactPage, ...policyPages]

/** Every section the website reads. */
export const SECTIONS = new Map([...menu, shared, settings].flatMap((p) => p.sections).map((s) => [s.key, s]))

// The sections each page shows, top to bottom. Blocks that fill themselves from the
// product list (the moving names and featured products) are left out on purpose, as are the two forms.
const layout: Record<string, string[]> = {
  home: ['home.hero', 'home.highlights', 'home.about', 'home.categories', 'home.why', 'home.clients', 'shared.process', 'shared.quality', 'shared.mission', 'shared.values', 'home.faq', 'home.contact', 'home.cta'],
  about: ['about.hero', 'about.overview', 'about.infrastructure', 'about.supply', 'shared.mission', 'shared.values', 'shared.quality', 'shared.process', 'about.cta'],
  careers: ['careers.hero', 'careers.culture', 'careers.openings'],
  contact: ['contact.hero', 'contact.cards', 'contact.addresses', 'contact.map'],
}

export const PAGES: Page[] = menu.map((p) => (layout[p.id] ? { ...p, sections: layout[p.id].map((key) => SECTIONS.get(key)!) } : p))

const LIMITS = { text: 300, textarea: 8000, items: 40 }
/** A page on this site, or a web, email or phone address. Never script. */
const LINK_PATTERN = /^(\/(?!\/)\S*|https?:\/\/\S+|mailto:\S+|tel:[+\d -]+|#\S*)?$/
/** Only pictures this site holds: a built-in one, an upload, or a file under /images or /brand. */
export const IMAGE_PATTERN = /^(asset:[\w-]+(\/[\w-]+)?|\/api\/media\/\d+|\/(images|brand)\/[\w-]+\.(webp|png|jpe?g))$/

function cleanValue(field: Field, value: unknown, fallback: unknown): unknown {
  switch (field.type) {
    case 'boolean':
      return typeof value === 'boolean' ? value : fallback
    case 'image':
      return typeof value === 'string' && IMAGE_PATTERN.test(value) ? value : fallback
    case 'link':
      return typeof value === 'string' && value.length <= LIMITS.text && LINK_PATTERN.test(value.trim()) ? value.trim() : fallback
    case 'icon':
      return typeof value === 'string' && (ICONS as readonly string[]).includes(value) ? value : ICONS[0]
    case 'select':
      return field.options!.some((o) => o.value === value) ? value : field.options![0].value
    case 'list':
      if (!Array.isArray(value)) return fallback
      return value.slice(0, LIMITS.items).map((entry) => Object.fromEntries(field.fields!.map((f) => [f.name, cleanValue(f, entry?.[f.name], '')])))
    default:
      return typeof value === 'string' ? value.slice(0, LIMITS[field.type]).trim() : fallback
  }
}

/** Keeps only known fields with acceptable values. */
export function cleanSection(target: Section, input: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const field of target.fields) out[field.name] = cleanValue(field, input?.[field.name], target.defaults[field.name] ?? '')
  // Deleted sections are kept, so they can be brought back with their wording.
  out.deleted = input?.deleted === true
  out.visible = !out.deleted && input?.visible !== false
  return out
}
