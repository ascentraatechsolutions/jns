import { expect, test as base, type Page } from '@playwright/test'
import { products } from '../src/data/products'
import { ALPHABET, letterCounts, letterOf } from '../src/utils/productFilters'
import { policyNav, mainNav, productMenu } from '../src/data/navigation'

/** Every test fails on console errors or warnings, page exceptions and failed local requests. */
const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ context, page }, use) => {
      // Third parties are stubbed so the run does not depend on them.
      await context.route(/google\.com|wa\.me/, (r) => r.fulfill({ body: '' }))
      const problems: string[] = []
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.text().startsWith('You have Reduced Motion enabled') && problems.push(`${page.url()} ${m.text()}`))
      page.on('pageerror', (e) => problems.push(`${page.url()} ${e.message}`))
      page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`))
      await use(problems)
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})

const routes = ['/', '/about', '/products', '/products/xphos-pd-g3', '/rfq', '/careers', '/contact', ...policyNav.map((p) => p.to), '/no-such-page']
const widths = { mobile320: 320, mobile390: 390, tablet820: 820, laptop1180: 1180, desktop1440: 1440 }
/** The address changes before the new page arrives, so navigation waits for its heading. */
const headings: Record<string, string> = {
  '/': 'Your Bridge to',
  '/about': 'Building Reliable Chemical Supply Partnerships',
  '/products': 'Explore Our Chemical Products',
  '/careers': 'Build Your Career',
  '/contact': 'Discuss Your Chemical Requirements',
}
const results = (page: Page) => page.locator('[aria-label="Product results"] [role=status]')
const productLinks = (page: Page) => page.locator('[aria-label="Product results"] article h3 a')

async function checkLayout(page: Page, label: string) {
  await expect(page.locator('h1')).toHaveCount(1)
  // Scroll through so lazy images load before they are checked.
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 600) await page.evaluate((top) => window.scrollTo(0, top), y)
  await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src)), { message: `${label}: images` }).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${label}: horizontal overflow`).toBeLessThanOrEqual(0)
}

for (const [name, width] of Object.entries(widths)) {
  test(`layout at ${name}: every route loads directly, without overflow or broken images`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 850 })
    for (const route of routes) {
      await page.goto(route)
      await checkLayout(page, route)
    }
    // The basket and confirmation with content, using a very long product name.
    await page.goto('/products/bis-triphenylphosphine-palladium-ii-dichloride')
    await page.getByRole('button', { name: /^Add Bis.*to RFQ basket$/ }).click()
    await page.goto('/rfq')
    await checkLayout(page, 'basket with item')
    await page.getByLabel('Full Name').fill('A'.repeat(60))
    await page.getByLabel('Email Address').fill('a@example.com')
    await page.getByLabel('Phone Number').fill('9000000000')
    await page.getByRole('button', { name: 'Submit Enquiry' }).click()
    await expect(page).toHaveURL(/confirmation/)
    await checkLayout(page, 'confirmation')
  })
}

test('header: the five main pages, active state and category menu', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Primary' })
  for (const item of [...mainNav].reverse()) {
    await nav.getByRole('link', { name: item.label, exact: true }).first().click()
    await expect(page).toHaveURL(new RegExp(`${item.to}$`))
    await expect(page.locator('h1')).toContainText(headings[item.to])
    await expect(page.locator('h1')).not.toContainText('could not find')
    await expect(nav.getByRole('link', { name: item.label, exact: true }).first()).toHaveAttribute('aria-current', 'page')
  }
  for (const item of productMenu) {
    // Pages scroll back to the top smoothly; the header moves until that finishes.
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await page.getByRole('button', { name: 'Show product categories' }).click()
    await nav.getByRole('link', { name: item.label, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(item.to.replace('?', '\\?') + '$'))
    // Wait for the page itself, not just the address, before using the menu again.
    await expect(page.getByRole('heading', { name: 'Explore Our Chemical Products' })).toBeVisible()
    if (item.to.includes('?')) await expect(page.getByRole('button', { name: `Remove filter ${item.label}` })).toBeVisible()
    else await expect(page.getByRole('button', { name: /^Remove filter/ })).toHaveCount(0)
  }
})

test('footer: every link and all four policy pages', async ({ page }) => {
  test.setTimeout(120_000)
  for (const link of [...mainNav, ...productMenu.slice(1), ...policyNav]) {
    await page.goto('/about')
    await page.locator('footer').getByRole('link', { name: link.label, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(link.to.replace('?', '\\?') + '$'))
    await expect(page.locator('h1')).not.toContainText('could not find')
  }
  for (const policy of policyNav) {
    await page.goto(policy.to)
    await expect(page.locator('h1')).toHaveText(policy.label)
    await expect(page.getByText('Draft for review.')).toBeVisible()
    for (const anchor of await page.getByRole('navigation', { name: 'On this page' }).getByRole('link').all()) {
      await expect(page.locator((await anchor.getAttribute('href'))!)).toHaveCount(1)
    }
  }
})

test('A–Z: every letter shows exactly its products, empty letters are disabled', async ({ page }) => {
  await page.goto('/products')
  const counts = letterCounts(products)
  const bar = page.getByRole('group', { name: 'Filter products by first letter' })
  for (const letter of ALPHABET) {
    const count = counts[letter] ?? 0
    const button = bar.getByRole('button', { name: new RegExp(`^${letter}: `) })
    if (!count) {
      await expect(button).toBeDisabled()
      continue
    }
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(productLinks(page)).toHaveCount(count)
    const names = await productLinks(page).allTextContents()
    expect(names.sort()).toEqual(products.filter((p) => letterOf(p) === letter).map((p) => p.name).sort())
  }
  await bar.getByRole('button', { name: 'All', exact: true }).click()
  await expect(results(page)).toContainText(`of ${products.length}`)
})

test('search, filters, sorting, pagination and layout toggle', async ({ page }) => {
  await page.goto('/products')
  // The name directory, the default, lists everything without paging.
  await expect(productLinks(page)).toHaveCount(products.length)
  await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0)
  await page.getByRole('button', { name: 'list view' }).click()
  const box = page.getByRole('searchbox')
  // name, product code, CAS number, category, chemical name, synonym
  for (const [term, total] of [['Acetone', 1], ['DEMO-MC-009', 1], ['1445085-55-1', 1], ['Metal Catalysts', 9], ['Propan-2-one', 1], ['Caustic soda', 1]] as const) {
    await box.fill(term)
    await expect(results(page), term).toContainText(`of ${total}`)
  }
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(box).toHaveValue('')

  for (const size of ['12', '24', '48']) {
    await page.getByLabel('Products per page').selectOption(size)
    await expect(productLinks(page)).toHaveCount(Number(size))
  }
  await page.getByLabel('Products per page').selectOption('12')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(results(page)).toContainText('13–24')
  await page.getByRole('button', { name: 'Previous' }).click()
  await expect(results(page)).toContainText('1–12')

  await page.getByLabel('Sort products').selectOption('name-desc')
  await expect(productLinks(page).first()).toHaveText('Zinc Oxide')
  await page.getByLabel('Sort products').selectOption('category')
  await expect(productLinks(page).first()).toHaveText('Acetic Acid')

  const filters = page.locator('aside[aria-label="Product filters"]')
  await filters.getByLabel('Organic Chemicals', { exact: true }).check()
  await filters.getByLabel('Solvent').check()
  await filters.getByLabel('Product Name').fill('ace')
  await filters.getByRole('button', { name: 'Apply Filters' }).click()
  await expect(results(page)).toContainText('of 3')
  await page.getByRole('button', { name: 'grid view' }).click()
  await expect(page.locator('[aria-label="Product results"] article')).toHaveCount(3)
  await page.reload()
  await expect(page.locator('[aria-label="Product results"] article')).toHaveCount(3)
  await page.getByRole('button', { name: 'Remove filter Solvent' }).click()
  await expect(filters.getByLabel('Solvent')).not.toBeChecked()
  await filters.getByRole('button', { name: 'Reset Filters' }).click()
  await expect(results(page)).toContainText(`of ${products.length}`)
  await filters.getByLabel(/Under 100/).check()
  await filters.getByRole('button', { name: 'Apply Filters' }).click()
  await expect(page.getByRole('button', { name: 'Remove filter Under 100 g/mol' })).toBeVisible()
  await expect(filters.getByRole('heading', { name: /Filters/ }).or(page.locator('aside h2'))).toContainText('1')
  await filters.getByRole('button', { name: 'Reset Filters' }).click()
  await box.fill('aceton')
  await expect(page.locator('[aria-label="Product results"] mark').first()).toHaveText(/aceton/i)
  await box.fill('zzzz')
  await expect(page.getByRole('heading', { name: 'No matching products' })).toBeVisible()
})

test(`all ${products.length} product detail pages show their own data`, async ({ page }) => {
  test.setTimeout(180_000)
  for (const p of products) {
    await page.goto(`/products/${p.slug}`)
    await expect(page.locator('h1'), p.slug).toHaveText(p.name)
    await expect(page.getByRole('cell', { name: p.casNumber!, exact: true })).toBeVisible()
    await expect(page.getByRole('row', { name: 'Inv. Status Enquire' })).toBeVisible()
    await expect(page).toHaveTitle(new RegExp(p.casNumber!))
    await expect(page.getByRole('heading', { name: 'Related Products' })).toBeVisible()
  }
})

test('detail actions and RFQ basket: add, no duplicates, update, remove, persist', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/products/acetone')
  await expect(page.getByRole('link', { name: 'Share on WhatsApp' })).toHaveAttribute('href', /wa\.me.*67-64-1/)
  await page.getByRole('button', { name: 'Copy Product Information' }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('67-64-1')
  await page.getByRole('button', { name: 'Add Acetone to RFQ basket' }).click()
  await page.getByRole('button', { name: 'Acetone is in your RFQ basket' }).click()
  await expect(page.getByRole('link', { name: 'RFQ basket, 1 item' })).toBeVisible()
  await page.goto('/products/toluene')
  await page.getByRole('button', { name: 'Request a Quote' }).click()
  await expect(page).toHaveURL(/\/rfq$/)
  await expect(page.getByRole('heading', { name: 'Your Products (2)' })).toBeVisible()

  await page.getByLabel('Quantity of Acetone').fill('25')
  await page.getByLabel('Unit for Acetone').selectOption('L')
  await page.getByLabel('Quantity of Toluene').fill('3')
  await page.getByLabel('Quantity of Toluene').fill('4.5')
  await page.reload()
  await expect(page.getByLabel('Quantity of Acetone')).toHaveValue('25')
  await expect(page.getByLabel('Unit for Acetone')).toHaveValue('L')
  await expect(page.getByLabel('Quantity of Toluene')).toHaveValue('4.5')

  await page.getByRole('button', { name: 'Remove Acetone' }).click()
  await expect(page.getByRole('heading', { name: 'Your Products (1)' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'RFQ basket, 1 item' })).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Quantity of Acetone')).toHaveCount(0)
  await page.getByRole('button', { name: 'Remove Toluene' }).click()
  await expect(page.getByRole('heading', { name: 'Your basket is empty' })).toBeVisible()
  await page.getByRole('button', { name: 'Submit Enquiry' }).click()
  await expect(page.getByText('Add a product to the basket or describe what you need.')).toBeVisible()
})

test('mobile: menu navigation and filter drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  for (const item of [...mainNav].reverse()) {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: item.label, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${item.to}$`))
    await expect(page.locator('h1')).toContainText(headings[item.to])
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await page.goto('/products')
  await page.getByRole('button', { name: 'Filters' }).click()
  const drawer = page.getByRole('dialog', { name: 'Product filters' })
  await drawer.getByLabel('Specialty Chemicals').check()
  await drawer.getByRole('button', { name: 'Apply Filters' }).click()
  await expect(drawer).toBeHidden()
  await expect(results(page)).toContainText('of 7')
})

test('category menu works by touch and keyboard on a wide screen', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Show product categories' })
  const link = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Metal Catalysts' })
  await toggle.tap()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await toggle.tap()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(link).toBeVisible()
  await toggle.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await context.close()
})

test('reference layout: name tiles, detail tabs and suggestion search', async ({ page }) => {
  await page.goto('/products')
  await page.getByRole('link', { name: 'Acetone', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Acetone')

  const overview = page.getByRole('tab', { name: 'Product Overview' })
  await expect(overview).toHaveAttribute('aria-selected', 'true')
  await overview.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Description' })).toBeFocused()
  await expect(page.getByRole('tabpanel')).toContainText('Demonstration entry')
  await page.getByRole('tab', { name: 'Technical Data' }).click()
  await expect(page.getByRole('tabpanel')).toContainText('Safety Data Sheets')
  await expect(page.getByRole('link', { name: 'Request SDS' })).toHaveAttribute('href', /^mailto:.*Acetone/)

  const search = page.getByRole('combobox', { name: 'Find a product' })
  await search.fill('108-88-3')
  await search.press('ArrowDown')
  await search.press('Enter')
  await expect(page.locator('h1')).toHaveText('Toluene')
  await search.fill('acet')
  await page.getByRole('option', { name: /^Acetone/ }).click()
  await expect(page.locator('h1')).toHaveText('Acetone')
  await search.fill('Metal Catalysts')
  await search.press('Enter')
  await expect(results(page)).toContainText('of 9')

  await page.goto('/products/acetone')
  await page.getByRole('group', { name: 'Filter products by first letter' }).getByRole('button', { name: /^T: / }).click()
  await expect(page).toHaveURL(/letter=T/)
  await expect(page.getByRole('button', { name: 'Remove filter Letter: T' })).toBeVisible()
})

test('quick quote on a product page validates and confirms', async ({ page }) => {
  await page.goto('/products/xphos-pd-g3')
  const form = page.getByRole('region', { name: /custom quote/ })
  await form.getByRole('button', { name: 'Submit' }).click()
  await expect(form.getByText('Choose a unit.')).toBeVisible()
  await expect(form.getByLabel('Name')).toBeFocused()
  await form.getByLabel('Name').fill('Test Buyer')
  await form.getByLabel('Email').fill('buyer@example.com')
  await form.getByLabel('Qty').fill('-1')
  await form.getByLabel('Unit').selectOption('g')
  await form.getByRole('button', { name: 'Submit' }).click()
  await expect(form.getByText('Enter a quantity above zero.')).toBeVisible()
  await form.getByLabel('Qty').fill('5')
  await form.getByRole('button', { name: 'Submit' }).click()
  await expect(page.getByText('Quote request received (demo)')).toBeVisible()
})

for (const [name, width] of [['mobile', 390], ['tablet', 820], ['desktop', 1440]] as const) {
  test(`motion on ${name}: finishes visible, and is switched off for reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/')
    await expect(page.locator('h1')).toHaveCSS('opacity', '1')
    const heading = page.getByRole('heading', { name: 'Why Choose JNS Organics?' })
    await heading.scrollIntoViewIfNeeded()
    await expect(heading.locator('..')).toHaveCSS('opacity', '1')
    // A leftover transform on the page wrapper would break sticky elements.
    await expect(page.locator('main > div')).toHaveCSS('transform', 'none')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/about')
    await expect(page.locator('main > div')).toHaveCSS('animation-name', 'none')
  })
}
