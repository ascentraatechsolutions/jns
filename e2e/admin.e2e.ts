import { expect, ready, test } from './test'
import { PAGES } from '../src/content/schema.ts'

const email = process.env.ADMIN_EMAIL!
const password = process.env.ADMIN_PASSWORD!
const name = 'Zeta Test Compound'

// One after the other: the last test changes the password.
test.describe.configure({ mode: 'serial' })

test('the product API refuses changes without a sign-in', async ({ request }) => {
  expect((await request.post('/api/admin/products', { data: { name, category: 'organic' } })).status()).toBe(401)
  expect((await request.delete('/api/admin/products/1')).status()).toBe(401)
  expect((await request.get('/api/admin/me', { headers: { cookie: 'jns_admin=e30.forged' } })).status()).toBe(401)
})

test('the content API refuses changes without a sign-in', async ({ request }) => {
  expect((await request.put('/api/admin/content/home.hero', { data: { title: 'x' } })).status()).toBe(401)
  expect((await request.delete('/api/admin/content/home.hero')).status()).toBe(401)
  expect((await request.post('/api/admin/media', { headers: { 'content-type': 'image/png' }, data: Buffer.from('x') })).status()).toBe(401)
})

test('admin edits text, pictures, cards and visibility, and can restore them', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('dialog', (dialog) => dialog.accept())
  await page.goto('/admin?page=home')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Home page', level: 1 })).toBeVisible()

  const preview = page.frameLocator('iframe[title="Home page preview"]')
  const controls = (label: string) => preview.getByRole('group', { name: label, exact: true })
  const hero = page.getByRole('dialog', { name: 'Top banner' })

  // The preview is the page alone, without the website's navbar and footer.
  await expect(preview.locator('h1')).toBeVisible()
  await expect(preview.locator('header, footer')).toHaveCount(0)

  // The whole page is on show, and the banner can be edited but not deleted.
  await expect(preview.locator('h1')).toContainText('Your Bridge')
  for (const name of ['Edit', 'Hide', 'Delete']) await expect(controls('Top banner').getByRole('button', { name })).toBeVisible()
  // Blocks that fill themselves from the products have no buttons, and four products are featured.
  await expect(preview.getByRole('group', { name: 'Featured products' })).toHaveCount(0)
  await expect(preview.getByRole('group', { name: 'Moving product names strip' })).toHaveCount(0)
  await controls('Top banner').getByRole('button', { name: 'Edit' }).click()
  await hero.getByLabel('Heading', { exact: true }).fill('A headline from the *dashboard*')
  await hero.locator('input[type=file]').setInputFiles('src/assets/clients/syngene.webp')
  await expect(hero.getByRole('img')).toHaveAttribute('src', /\/api\/media\/\d+/)
  await hero.getByRole('button', { name: 'Add number' }).click()
  await hero.getByLabel('Number', { exact: true }).last().fill('99')
  await hero.getByLabel('Label', { exact: true }).last().fill('Added from admin')
  await hero.getByLabel('First button link').fill('javascript:alert(1)')
  await hero.getByRole('button', { name: 'Save' }).click()
  await expect(hero).toBeVisible()
  await hero.getByLabel('First button link').fill('/contact')
  await page.screenshot({ path: info.outputPath('dialog.png') })
  await hero.getByRole('button', { name: 'Save' }).click()
  await expect(hero).toHaveCount(0)
  await expect(preview.locator('h1')).toContainText('A headline from the dashboard')
  await page.screenshot({ path: info.outputPath('editor.png') })

  const visitor = await page.context().newPage()
  await visitor.goto('/')
  await ready(visitor)
  await expect(visitor.locator('h1')).toContainText('A headline from the dashboard')
  await expect(visitor.getByText('Added from admin')).toBeVisible()
  await expect(visitor.locator('img[src^="/api/media/"]')).toBeVisible()
  await expect(visitor.getByRole('button', { name: 'Edit' })).toHaveCount(0)
  await expect(visitor.getByRole('link', { name: 'Explore Our Products' }).first()).toHaveAttribute('href', '/contact')
  await expect(visitor.locator('article')).toHaveCount(4)

  await controls('Top banner').getByRole('button', { name: 'Edit' }).click()
  await hero.getByRole('button', { name: 'Restore original' }).click()
  await expect(preview.locator('h1')).toContainText('Your Bridge')

  // Hiding takes a section off the website; it can be shown again.
  const companies = () => visitor.getByText('Companies We Work With')
  await controls('Client logos').getByRole('button', { name: 'Hide' }).click()
  await expect(preview.getByText('“Client logos” is hidden')).toBeVisible()
  await visitor.reload()
  await expect(visitor.locator('h1')).toContainText('Your Bridge')
  await expect(companies()).toHaveCount(0)
  await controls('Client logos').getByRole('button', { name: 'Show' }).click()
  await expect(controls('Client logos').getByRole('button', { name: 'Hide' })).toBeVisible()

  // Deleting removes it from the preview too, until it is restored.
  await controls('Client logos').getByRole('button', { name: 'Delete' }).click()
  await expect(controls('Client logos')).toHaveCount(0)
  await visitor.reload()
  await expect(visitor.locator('h1')).toContainText('Your Bridge')
  await expect(companies()).toHaveCount(0)
  await page.getByRole('button', { name: 'Restore Client logos' }).click()
  await expect(controls('Client logos')).toBeVisible()
  await visitor.reload()
  await expect(companies()).toBeVisible()

  // Contact details are edited from the section that shows them.
  await controls('Get in touch').getByRole('button', { name: 'Edit' }).click()
  const touch = page.getByRole('dialog', { name: 'Get in touch' })
  await touch.getByLabel('Email address').fill('sales@example.com')
  await touch.getByRole('button', { name: 'Save' }).click()
  await expect(touch).toHaveCount(0)
  await visitor.reload()
  await expect(visitor.getByText('sales@example.com').first()).toBeVisible()
  await controls('Get in touch').getByRole('button', { name: 'Edit' }).click()
  await touch.getByRole('button', { name: 'Restore original' }).click()
  await expect(touch).toHaveCount(0)
  await visitor.close()

  // Every page shows each of its sections, on a phone too.
  await page.setViewportSize({ width: 390, height: 800 })
  for (const contentPage of PAGES.filter((p) => p.id !== 'products')) {
    await page.goto(`/admin?page=${contentPage.id}`)
    const frame = page.frameLocator(`iframe[title="${contentPage.label} preview"]`)
    for (const section of contentPage.sections) await expect(frame.locator(`[data-section="${section.key}"]`)).toBeAttached()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), contentPage.id).toBeLessThanOrEqual(0)
  }
  await page.screenshot({ path: info.outputPath('editor-mobile.png') })
  expect(errors).toEqual([])
})

test('messages from the three forms reach the Emails section', async ({ page, request }) => {
  const person = { email: 'inbox@example.com', phone: '9000000000' }
  const send = (type: string, data: object) => request.post(`/api/forms/${type}`, { data })
  expect((await send('contact', { ...person, fullName: 'Inbox Contact', subject: 'Price', message: 'Line one\nLine two' })).status()).toBe(201)
  expect((await send('quote', { email: person.email, name: 'Inbox Quote', product: 'Acetone', qty: '5', unit: 'kg' })).status()).toBe(201)
  const application = { ...person, fullName: 'Inbox Applicant', position: 'Sales' }
  // A file that only claims to be a PDF is refused.
  expect((await send('career', { ...application, resume: { name: 'cv.pdf', data: Buffer.from('<script>').toString('base64') } })).status()).toBe(400)
  expect((await send('career', { ...application, resume: { name: 'cv.pdf', data: Buffer.from('%PDF-1.4 test').toString('base64') } })).status()).toBe(201)
  expect((await send('contact', { ...person, fullName: 'No message', subject: 'x' })).status()).toBe(400)
  for (const path of ['/api/admin/submissions', '/api/admin/submissions/1/resume']) expect((await request.get(path)).status()).toBe(401)

  page.on('dialog', (dialog) => dialog.accept())
  await page.goto('/admin?page=emails')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  const messages = page.getByRole('list', { name: 'Messages' })
  for (const name of ['Inbox Contact', 'Inbox Quote', 'Inbox Applicant']) await expect(messages.getByText(name)).toBeVisible()

  await messages.getByRole('button', { name: /Inbox Applicant/ }).click()
  const download = page.waitForEvent('download')
  await messages.getByRole('link', { name: 'Download resume' }).click()
  expect((await download).suggestedFilename()).toBe('cv.pdf')
  await expect(messages.getByText('Email is not set up yet')).toBeVisible()

  await messages.getByRole('button', { name: /Inbox Contact/ }).click()
  await expect(messages.getByText('Line two')).toBeVisible()
  await messages.getByRole('button', { name: 'Delete' }).click()
  await expect(messages.getByText('Inbox Contact')).toHaveCount(0)
})

test('admin adds, edits and deletes a product, and the website follows', async ({ page }, info) => {
  await page.goto('/admin')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('not-the-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert').filter({ hasText: /./ })).toHaveText('Wrong email or password.')
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Home page', level: 1 })).toBeVisible()
  await page.getByRole('button', { name: 'Products page' }).click()
  await expect(page.getByRole('heading', { name: 'Product page' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('dashboard.png') })

  const list = page.getByRole('region', { name: 'Product list' })
  await page.getByRole('button', { name: 'Add product' }).click()
  const form = page.getByRole('dialog', { name: 'Add product' })
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(form.getByText('Enter the product name.')).toBeVisible()
  await form.getByLabel('Product name').fill(name)
  await expect(form.getByText('Will be listed under “Z”')).toBeVisible()
  await form.getByLabel('Category').selectOption('organic')
  await expect(form.getByText('Enter the CAS number.')).toBeVisible()
  // Any number is accepted, whatever its last digit.
  await form.getByLabel('CAS number').fill('66-17-6')
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(form.getByText('Enter the molecular weight.')).toBeVisible()
  await form.getByLabel('Molecular weight').fill('abc')
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(form.getByText('Enter a number, such as 58.08.')).toBeVisible()
  await form.getByLabel('Molecular weight').fill('0')
  await form.locator('input[type=file]').setInputFiles('src/assets/clients/syngene.webp')
  await expect(form.getByRole('img')).toHaveAttribute('src', /\/api\/media\/\d+/)
  await page.screenshot({ path: info.outputPath('form.png') })
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(form).toHaveCount(0)
  await expect(list.getByText(name)).toBeVisible()

  // A second product with the same name is refused.
  await page.getByRole('button', { name: 'Add product' }).click()
  await form.getByLabel('Product name').fill(name.toUpperCase())
  await form.getByLabel('Category').selectOption('organic')
  await form.getByLabel('CAS number').fill('1-2-3')
  await form.getByLabel('Molecular weight').fill('123')
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(form.getByText('A product with this name already exists.')).toBeVisible()
  await form.getByRole('button', { name: 'Cancel' }).click()

  await page.goto('/products?letter=Z')
  await expect(page.getByRole('link', { name, exact: true })).toBeVisible()
  await page.getByRole('link', { name, exact: true }).click()
  await expect(page.locator('h1')).toHaveText(name)
  await expect(page.getByRole('img', { name: `Chemical structure of ${name}` })).toHaveAttribute('src', /\/api\/media\/\d+/)

  // The eye icon opens the page in the same tab, and Back returns to the list.
  await page.goto('/admin?page=products')
  await page.getByRole('link', { name: `View ${name}` }).click()
  await expect(page.locator('h1')).toHaveText(name)
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Product page' })).toBeVisible()
  await page.getByRole('button', { name: `Edit ${name}` }).click()
  await page.getByRole('dialog').getByLabel('Product name').fill('Yttria Test Compound')
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
  await expect(list.getByText('Yttria Test Compound')).toBeVisible()

  await page.setViewportSize({ width: 390, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  await page.screenshot({ path: info.outputPath('mobile.png') })

  await page.getByRole('button', { name: 'Delete Yttria Test Compound' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete product' }).click()
  await expect(list.getByText('Yttria Test Compound')).toHaveCount(0)
  await page.goto('/products')
  await expect(page.getByRole('link', { name: 'Acetone', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Yttria Test Compound' })).toHaveCount(0)

  await page.goto('/admin')
  // Change the password: the old one must stop working.
  await page.getByRole('button', { name: 'Change password' }).click()
  const account = page.getByRole('dialog', { name: 'Change password' })
  await account.getByLabel('Current password').fill('not-the-password')
  await account.getByLabel('New password', { exact: false }).first().fill('a-new-test-password')
  await account.getByLabel('Confirm new password').fill('a-different-one')
  await account.getByRole('button', { name: 'Update password' }).click()
  await expect(account.getByText('do not match')).toBeVisible()
  await account.getByLabel('Confirm new password').fill('a-new-test-password')
  await account.getByRole('button', { name: 'Update password' }).click()
  await expect(account.getByText('That is not your current password.')).toBeVisible()
  await account.getByLabel('Current password').fill(password)
  await account.getByRole('button', { name: 'Update password' }).click()
  await expect(account).toHaveCount(0)
  expect((await page.request.post('/api/admin/login', { data: { email, password } })).status()).toBe(401)
  expect((await page.request.post('/api/admin/login', { data: { email, password: 'a-new-test-password' } })).status()).toBe(200)

  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Admin sign in' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Admin sign in' })).toBeVisible()
})
