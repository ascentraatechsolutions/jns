import { test as base, type Page } from '@playwright/test'

export { expect, type Page } from '@playwright/test'

/** Pages arrive drawn from the server a moment before they respond to clicks. This waits for React to take over. */
// The dashboard is drawn entirely in the browser, so anything it shows already works.
export const ready = (page: Page) => page.waitForFunction(() => location.pathname.startsWith('/admin') || 'ready' in document.documentElement.dataset)

/** Every visit through the test's own page waits until it can be used. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      await ready(page)
      return response
    }
    await use(page)
  },
})
