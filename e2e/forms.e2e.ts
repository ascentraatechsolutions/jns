import { expect, test, type Page } from '@playwright/test'

const sent = 'Frontend demonstration: this enquiry was simulated.'

async function openBasket(page: Page) {
  await page.goto('/products/xphos-pd-g3')
  await page.getByRole('button', { name: 'Add XPhos Pd G3 to RFQ basket' }).click()
  await page.getByRole('link', { name: 'RFQ basket, 1 item' }).click()
  await expect(page.getByRole('heading', { name: 'Your Products (1)' })).toBeVisible()
}

/** Fills a field and waits until React has rendered that value back. */
async function enter(page: Page, label: string, value: string) {
  const field = page.getByLabel(label)
  await field.fill(value)
  await expect(field).toHaveValue(value)
}

async function enterContactDetails(page: Page) {
  await enter(page, 'Full Name', 'Test Buyer')
  await enter(page, 'Email Address', 'buyer@example.com')
  await enter(page, 'Phone Number', '+91 9000000000')
}

const submit = (page: Page) => page.getByRole('button', { name: 'Submit Enquiry' }).click()
const quantity = 'Quantity of XPhos Pd G3'

test('a failed submit moves focus at once and never takes it back later', async ({ page }) => {
  await openBasket(page)
  // Click submit, move to another field immediately, then let two frames pass.
  const result = await page.evaluate(async () => {
    const button = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Submit Enquiry')!
    button.click()
    const focusedAfterSubmit = document.activeElement?.getAttribute('name')
    const qty = document.querySelector<HTMLInputElement>('[aria-label="Quantity of XPhos Pd G3"]')!
    qty.focus()
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    return { focusedAfterSubmit, userStillInQuantity: document.activeElement === qty }
  })
  expect(result).toEqual({ focusedAfterSubmit: 'fullName', userStillInQuantity: true })
})

for (const bad of ['-2', '0', 'abc', '1e3']) {
  test(`quantity "${bad}" is rejected`, async ({ page }) => {
    await openBasket(page)
    await enterContactDetails(page)
    await enter(page, quantity, bad)
    await submit(page)
    await expect(page.getByRole('alert')).toContainText('Quantities must be numbers greater than zero')
    await expect(page.getByLabel(quantity)).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel(quantity)).toHaveValue(bad)
    await expect(page.getByLabel(quantity)).toBeFocused()
    await expect(page).toHaveURL(/\/rfq$/)
  })
}

for (const good of ['5', '0.5', '']) {
  test(`quantity "${good}" is accepted`, async ({ page }) => {
    await openBasket(page)
    await enterContactDetails(page)
    await enter(page, quantity, good)
    await submit(page)
    await expect(page.getByText(sent)).toBeVisible()
    await expect(page.getByText(good ? `${good} kg` : 'Quantity not given', { exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'RFQ basket, 0 items' })).toBeVisible()
  })
}

test('correcting a rejected quantity submits the latest value', async ({ page }) => {
  await openBasket(page)
  await submit(page)
  await enterContactDetails(page)
  await enter(page, quantity, '-2')
  await submit(page)
  await expect(page.getByRole('alert')).toBeVisible()
  await enter(page, quantity, '7')
  await expect(page.getByRole('alert')).toBeHidden()
  await submit(page)
  await expect(page.getByText('7 kg', { exact: true })).toBeVisible()
})

test('fields are locked while sending, so nothing changes after validation', async ({ page }) => {
  await page.clock.install()
  await openBasket(page)
  await enterContactDetails(page)
  await enter(page, quantity, '5')
  // Freeze time so the short simulated send cannot finish while it is being checked.
  await page.clock.pauseAt(new Date(Date.now() + 60_000))
  await submit(page)
  await expect(page.getByRole('button', { name: 'Submitting…' })).toBeDisabled()
  await expect(page.getByLabel(quantity)).toBeDisabled()
  await expect(page.getByLabel('Full Name')).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Remove XPhos Pd G3' })).toBeDisabled()
})

test('leaving the page while sending cancels the submission', async ({ page }) => {
  await page.clock.install()
  await openBasket(page)
  await enterContactDetails(page)
  // Freeze time so the send is certainly still in progress when we navigate away.
  await page.clock.pauseAt(new Date(Date.now() + 60_000))
  await submit(page)
  await expect(page.getByRole('button', { name: 'Submitting…' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About Us' }).click()
  await expect(page).toHaveURL(/\/about$/)
  await page.clock.runFor(5000) // well past the simulated send, on a controlled clock
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.getByRole('link', { name: 'RFQ basket, 1 item' })).toBeVisible()
})

test('contact form rejects bad input and accepts good input', async ({ page }) => {
  await page.goto('/contact')
  await submit(page)
  await expect(page.getByText('Enter your message.')).toBeVisible()
  await expect(page.getByLabel('Full Name')).toBeFocused()
  await enter(page, 'Full Name', 'T')
  await enter(page, 'Email', 'bad')
  await enter(page, 'Phone Number', '123')
  await enter(page, 'Subject', 'S')
  await enter(page, 'Message', 'M')
  await submit(page)
  await expect(page.getByText('Enter a valid email address.')).toBeVisible()
  await expect(page.getByText('Enter a valid phone number')).toBeVisible()
  await enter(page, 'Email', 't@example.com')
  await enter(page, 'Phone Number', '9000000000')
  await submit(page)
  await expect(page.getByText('Enquiry submitted (demo)')).toBeVisible()
})

test('careers form rejects a wrong resume type and accepts a PDF', async ({ page }) => {
  await page.goto('/careers')
  await enter(page, 'Full Name', 'T')
  await enter(page, 'Email', 't@example.com')
  await enter(page, 'Phone', '9000000000')
  await enter(page, 'Position of Interest', 'Sales')
  const resume = page.getByLabel('Resume Upload')
  await resume.setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('a') })
  await page.getByRole('button', { name: 'Submit Application' }).click()
  await expect(page.getByText('Resume must be a PDF')).toBeVisible()
  await expect(resume).toBeFocused()
  await resume.setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') })
  await page.getByRole('button', { name: 'Submit Application' }).click()
  await expect(page.getByText('Profile received (demo)')).toBeVisible()
})

test('a page that fails to download shows a reload message, not a developer error', async ({ page }) => {
  test.skip(!!process.env.E2E_DEV, 'Blocks a built file, so it applies to production only')
  await page.goto('/')
  await page.route(/\/assets\/About-.*\.js$/, (route) => route.abort())
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About Us' }).click()
  await expect(page.getByRole('heading', { name: "This page didn't load" })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
  await page.unroute(/\/assets\/About-.*\.js$/)
  await page.getByRole('button', { name: 'Reload page' }).click()
  await expect(page.getByRole('heading', { name: 'Building Reliable Chemical Supply Partnerships' })).toBeVisible()
})
