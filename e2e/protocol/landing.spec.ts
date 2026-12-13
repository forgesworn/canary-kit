import { test, expect } from '@playwright/test'
import { waitForPersist } from '../helpers.js'

test.describe('Public Canary site', () => {
  test('keeps the homepage independent of app state and opens the workspace explicitly', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Open Canary', exact: true })).toBeVisible({ timeout: 3000 })
    await expect(page.locator('#login-signet, #app, #offline-name')).toHaveCount(0)
    await page.getByLabel('Try a mismatch').check()
    await expect(page.getByRole('status')).toContainText('The words differ', { timeout: 2000 })
    await page.getByLabel('Try a mismatch').uncheck()
    await expect(page.getByRole('status').locator('.same')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Spoken Token' }).first()).toHaveAttribute('href', './spoken-token/index.html')
    await page.getByRole('link', { name: 'Open Canary', exact: true }).click()
    await expect(page).toHaveURL(/\/app\/(?:index\.html)?$/)
    await expect(page.locator('#login-signet')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Canary home' })).toHaveAttribute('href', '../')
    await page.getByRole('link', { name: 'Canary home' }).click()
    await expect(page.locator('#app')).toHaveCount(0)
  })

  test('an old installed launch opens the app and its logo can still show the site', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
    await page.goto('/?source=launch')
    await expect(page).toHaveURL(/\/app\/index\.html\?source=launch$/, { timeout: 3000 })
    await page.getByRole('link', { name: 'Canary home' }).click()
    await expect(page.getByRole('link', { name: 'Open Canary', exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'Try an example' }).click()
    await expect(page.getByLabel('Try a mismatch')).toBeVisible()
  })

  test('a returning member can revisit the public site and reopen the same group', async ({ page }) => {
    await page.routeWebSocket(/.*/, socket => socket.close())
    await page.route('https://**/*', route => route.abort())
    await page.goto('/app/index.html')
    await page.locator('#offline-name').fill('Robin', { timeout: 3500 })
    await page.locator('#offline-form button').click()
    await page.locator('#recovery-phrase-skip').click()
    await page.locator('#welcome-create').click()
    await page.locator('[name=name]').fill('Family')
    await page.locator('#modal-form button[type=submit]').click()
    await expect(page.locator('#hero-word')).toBeVisible()
    await waitForPersist(page)
    await page.goto('/')
    await expect(page.locator('#hero-word, #app')).toHaveCount(0)
    await page.getByRole('link', { name: 'Open Canary', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Family', exact: true })).toBeVisible()
    await expect(page.locator('#hero-word')).toHaveClass(/masked/)
    for (const width of [320, 390, 768, 1024, 1360]) {
      await page.setViewportSize({ width, height: 850 })
      const overflow = await page.locator('#header, #content, .hero, .panel').evaluateAll(els =>
        els.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.id || el.className))
      expect(overflow, String(width)).toEqual([])
    }
  })

  test('older call and invite links reach the app with their fragment intact', async ({ page }) => {
    for (const hash of ['#call', '#j/0123456789abcdef0123456789abcdef', '#inv/AA', '#ack/abc%2F123', '#remote/abc']) {
      await page.goto('/' + hash)
      await expect(page).toHaveURL(/\/app\/(index\.html)?#/, { timeout: 3000 })
      expect(new URL(page.url()).hash).toBe(hash)
      await expect(page.locator('#login-signet')).toBeVisible()
    }
  })
})
