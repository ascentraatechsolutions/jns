# JNS Organics — Corporate Website (Phase 1: frontend only)

React 19, TypeScript, Vite, React Router, Tailwind CSS, Lucide icons and Framer Motion.
There is no backend or database. **Forms are simulated and send nothing.**

## Run it

Requires Node.js 22 or newer.

```bash
npm install
npm run dev       # development server, http://localhost:5173 (saved code changes show at once)
npm start         # the same, run under nodemon so setup file changes restart the server
npm test          # data, filtering and validation tests
npm run test:e2e  # site and form tests in a real browser (needs Google Chrome installed)
npm run build     # type check and production build into dist/
npm run preview   # serve the production build
npm run logo      # regenerate logo and favicon files from the original artwork
npm run facility  # rebuild the building photo from src/assets/facility-original.png
```

To host it, publish `dist/`. Refresh on any route is handled for Netlify (`_redirects`),
Vercel (`vercel.json`) and Apache (`.htaccess`). Other servers need all paths to fall back to `index.html`.

## Structure

```
src/
  config/site.ts     contact details, addresses, hours, facility photo
  data/              products, categories, company copy, FAQs, policies, jobs, navigation
  pages/             Home, About, Products, ProductDetails, RFQ, RFQConfirmation,
                     Careers, Contact, PolicyPage (four policies), NotFound
  components/        header, footer, common, product, forms
  layouts/           MainLayout
  hooks/             useProducts (filters in the URL), useRFQ (basket), useSeo
  utils/             productFilters, validators, formatters
  styles/            theme.css (brand tokens), globals.css
```

## Completed

- All pages and routes, including the four policy pages and a 404 page
- Sticky header, category dropdown, mobile slide-out menu, footer, back-to-top, breadcrumbs
- A–Z bar with disabled empty letters; search by name, code, CAS, category and synonym; suggestion search on product pages
- Filters (category, type, molecular weight, name, letter), search highlighting, sorting; name directory (default, unpaged), card and list views (12/24/48 per page)
- Product detail pages with a quick quote form, copy, WhatsApp share, add to RFQ and related products
- Page, scroll, menu and basket animations, switched off for reduced-motion users
- RFQ basket saved in the browser, quantities and units, enquiry form and confirmation
- Contact and careers forms with validation, loading, success and offline error states
- Per-page titles, descriptions, canonical and Open Graph tags; keyboard and focus support

## Simulated in the browser (Phase 1)

| Feature | What actually happens |
|---|---|
| RFQ, product quick quote, contact and careers submission | Validated, then a success message. Nothing is sent. |
| Resume upload | File type and size are checked. The file is not uploaded. |
| RFQ basket | Stored in `localStorage` on that device only. |

## Needs company input before launch

- [ ] **Facility photograph.** Approve the retouched signboard (master copy in `exports/`). The source
      is 1448×1086 and was enlarged 2× for export; only the new sign gains real detail. A full-resolution
      camera original would sharpen the rest. The photo shows a worker and a vehicle number plate:
      confirm both are acceptable to publish.
- [ ] **Product catalogue.** All 48 entries in `src/data/products.ts` are demonstration data with
      `DEMO-` codes. CAS check digits and molecular weights are tested for consistency only; this does
      not show that JNS stocks them. Replace them, then set `IS_DEMO_CATALOGUE = false`.
- [ ] A vector (SVG) logo file, if one exists. The current assets come from a PNG.
- [ ] Policy wording: all four pages are drafts, with open decisions in [brackets]
- [ ] Product safety notice wording (draft on the product page)
- [ ] RFQ unit options (kg, g, L, mL, Units, Other)
- [ ] Business hours, and the two map locations (pins come from the written addresses)
- [ ] Production domain (`site.url`, assumed `https://www.jnsorganics.com`)
- [ ] Job openings (`src/data/jobs.ts` is empty)
- [ ] Supporting copy written for this build: highlight and category descriptions, About "activities" cards
- [ ] Category images: these are line illustrations; supply photographs if preferred

## Reserved for Phase 2

Node.js/Express API, MongoDB, admin dashboard and login, product/RFQ/careers/contact/content
management, real uploads, email notifications, production deployment, server-rendered product SEO
and a sitemap. Link previews on social sites read only the static tags in `index.html` until then.
