import { expect, test, type Page } from './test'

/** Fills a field and waits until React has rendered that value back. */
async function enter(page: Page, label: string, value: string) {
  const field = page.getByLabel(label)
  await field.fill(value)
  await expect(field).toHaveValue(value)
}

const submit = (page: Page) => page.getByRole('button', { name: 'Submit Enquiry' }).click()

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
  await expect(page.getByText('Enquiry sent')).toBeVisible()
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
  await expect(page.getByText('Application sent')).toBeVisible()
})

test('a page that fails to download shows a reload message, not a developer error', async ({ page }) => {
  test.skip(!!process.env.E2E_DEV, 'Blocks a built file, so it applies to production only')
  await page.goto('/')
  await page.route(/\/_next\/static\/chunks\/.*\.js$/, (route) => route.abort())
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About Us' }).click()
  await expect(page.getByRole('heading', { name: "This page didn't load" })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
  await page.unroute(/\/_next\/static\/chunks\/.*\.js$/)
  await page.getByRole('button', { name: 'Reload page' }).click()
  await expect(page.getByRole('heading', { name: 'Building Reliable Chemical Supply Partnerships' })).toBeVisible()
})
