# JNS Organics — Corporate Website

Next.js 16, React 19, TypeScript, Tailwind CSS, Lucide icons and Framer Motion.
One Next.js application holds both the site and its API (Express handlers inside Next.js). A MySQL database holds the products, the editable content and the forms.

## Run it

Requires Node.js 22 or newer.

```bash
npm install
npm run dev       # development server, http://localhost:5173 (saved code changes show at once)
npm test          # data, filtering and validation tests
npm run test:e2e  # site and form tests in a real browser (needs Google Chrome installed)
npm run build     # type check and production build into .next/
npm run serve     # serve the production build on http://localhost:4000 (same as npm start)
npm run logo      # regenerate logo and favicon files from the original artwork
npm run facility  # rebuild the building photo from src/assets/facility-original.png
npm run structures # redraw the starter products' structure pictures into public/structures
```

To host it, run `npm run build`, then `npm run serve`, on a server with Node.js and access to MySQL. A static-only
host cannot run it.

## Backend and admin dashboard

Express handlers in `server/`, run by Next.js through `src/pages/api/[...path].js`, with a MySQL 8 database. The dashboard is at `/admin`.

```
copy .env.example .env.local  # set DB_PASSWORD
npm run db:setup            # creates the database, tables, admin account and starter products
npm run dev                 # site and API together on http://localhost:5173
```

The admin signs in with `ADMIN_EMAIL` and, the first time, `ADMIN_PASSWORD` from `.env.local`. Change the
password in the dashboard. If it is forgotten, `npm run db:setup -- --reset-password` restores the
one in `.env.local`. For production: `npm run build`, then
`npm run serve`, behind HTTPS.

### Product pictures

Each product can have a structure picture, shown below its molecular formula. Upload, replace or remove it
in the product form (JPG, PNG or WEBP). The starter products use drawings in `public/structures`; have a
chemist check them before launch. After updating an existing installation, run `npm run db:setup` once.

### Form messages

The contact, job application and product quote forms are saved in the database and listed under
**Emails** in the dashboard. Each is also emailed once `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` and
`MAIL_TO` are set in `.env.local` (see `.env.example`); restart the server afterwards. A message that could
not be emailed is marked "Not emailed" and can be sent again. Messages and resumes are personal data:
limit who can reach the database, and delete what is no longer needed.

### Editing the website

In the dashboard, **Website content** has one entry per page, including each of the four policy pages. A page is shown as visitors see it, with
Edit, Hide and Delete on each section. A hidden section keeps its place in the preview with a Show button;
deleted ones are listed above the preview and can be restored. The moving product names and the four featured
products have no buttons, because they follow the product list. The forms on the Careers and Contact pages have none either. Editing covers wording, pictures (JPG, PNG or WEBP), icons, cards, button text and links.
Client logos are managed on the Home page.

Fixed in code: page addresses, the order of sections, the header and footer, form field labels, product page
labels, category names and search-engine text.

The starting content is defined in `src/content/schema.ts`; add a field there and the dashboard
shows an input for it. The database stores only the sections that were edited (`content`) and
uploaded pictures (`media`), so back up both with the products. After updating an existing
installation, run `npm run db:setup` once to create these tables.

Use a database user limited to `jns_organics` in production, not `root`.

| Endpoint | Access |
|---|---|
| `GET /api/products`, `/api/content`, `/api/media/:id` | Public |
| `POST /api/admin/login`, `/logout`, `GET /api/admin/me` | Admin session |
| `PUT /api/admin/password` | Signed-in admin |
| `POST /api/admin/products`, `PUT` and `DELETE /api/admin/products/:id` | Signed-in admin |
| `PUT` and `DELETE /api/admin/content/:key`, `POST /api/admin/media` | Signed-in admin |

Browser tests use a separate `jns_organics_test` database, which is dropped and rebuilt each run.

## Structure

```
src/
  config/site.ts     contact details, addresses, hours, facility photo
  data/              products, categories, company copy, FAQs, policies, jobs, navigation
  app/               Next.js routes, one folder per page address
  pages/api/         hands /api requests to server/
  views/             Home, About, Products, ProductDetails,
                     Careers, Contact, PolicyPage (four policies), NotFound, admin
  components/        header, footer, common, product, forms
  layouts/           MainLayout
  hooks/             useProducts (filters in the URL)
  lib/               page titles and server-side database reads
  utils/             productFilters, validators, formatters
  styles/            theme.css (brand tokens), globals.css
```

## Completed

- All pages and routes, including the four policy pages and a 404 page
- Sticky header, category dropdown, mobile slide-out menu, footer, back-to-top, breadcrumbs
- A–Z bar with disabled empty letters; search by name, code, CAS, category and synonym; suggestion search on product pages
- Filters (category, type, molecular weight, name, letter), search highlighting, sorting; name directory (default, unpaged), card and list views (12/24/48 per page)
- Product detail pages with a quick quote form, copy, WhatsApp share and related products
- Page, scroll, and menu animations, switched off for reduced-motion users
- "Request a Quote" buttons call the company phone number
- Contact and careers forms with validation, loading, success and offline error states
- Per-page titles, descriptions, canonical and Open Graph tags; keyboard and focus support

## Needs company input before launch

- [ ] **Facility photograph.** Approve the retouched signboard (master copy in `exports/`). The source
      is 1448×1086 and was enlarged 2× for export; only the new sign gains real detail. A full-resolution
      camera original would sharpen the rest. The photo shows a worker and a vehicle number plate:
      confirm both are acceptable to publish.
- [ ] **Product catalogue.** All 48 entries in `src/data/products.ts` are demonstration data with
      `DEMO-` codes. CAS check digits and molecular weights are tested for consistency only; this does
      not show that JNS stocks them. Replace them, then set `IS_DEMO_CATALOGUE = false`.
- [ ] A vector (SVG) logo file, if one exists. The current assets come from a PNG.
- [ ] Policy wording: the four pages use neutral "contact us" wording where no rule has been supplied. Get legal approval
- [ ] Product safety notice wording (draft on the product page)
- [ ] Quick quote unit options (kg, g, L, mL, Units, Other)
- [ ] Map pins: the company embed is titled "Aragen Life Sciences", and the registered office shows the Annojiguda area only
- [ ] Production domain (`site.url`, assumed `https://www.jnsorganics.com`)
- [ ] Job openings (`src/data/jobs.ts` is empty)
- [ ] Supporting copy written for this build: highlight and category descriptions, About "activities" cards
- [ ] Category images: these are line illustrations; supply photographs if preferred

## Reserved for Phase 2

Quote, careers, contact and content management, real uploads, email notifications, production deployment, and a sitemap.
