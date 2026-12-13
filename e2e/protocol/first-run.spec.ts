import { test, expect } from '@playwright/test'

test.describe('First visit', () => {
  test('explains the call check without requiring an identity or losing an invitation', async ({ page }) => {
    const invite = '#j/0123456789abcdef0123456789abcdef'
    await page.goto('/app/' + invite)
    await expect(page.locator('#login-signet')).toHaveText('Join with Signet')
    const help = page.getByRole('button', { name: 'How it works' })
    await help.click({ timeout: 3000 })
    const guide = page.getByRole('dialog', { name: 'How Canary works' })
    await expect(guide).toBeVisible()
    await expect(guide.getByRole('listitem')).toHaveCount(3)
    await page.keyboard.press('Escape')
    await expect(guide).toBeHidden()
    await expect(help).toBeFocused()
    expect(new URL(page.url()).hash).toBe(invite)
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('canary:identity') ?? 'null'))).toBeNull()
    await expect(page.getByRole('link', { name: 'Spoken Token' })).toHaveAttribute('href', '../spoken-token/index.html')
  })

  test('keeps both routes, the name notice, recovery and relay controls usable at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/app/')
    const name = page.getByRole('textbox', { name: 'Display name' })
    await expect(name).toHaveAccessibleDescription(/public on Nostr/i, { timeout: 3000 })
    await expect(page.locator('#login-signet')).toBeInViewport()
    await name.fill('Test')
    await page.getByRole('button', { name: 'Switch to light mode' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(name).toHaveValue('Test')
    for (const label of ['Recover account', 'Relays']) {
      const summary = page.locator('summary').filter({ hasText: label })
      await summary.click()
      await expect(summary.locator('..')).toHaveJSProperty('open', true)
      await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 320)
      await summary.click()
    }
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light')
  })
})

test('a new group is reachable on a small phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.routeWebSocket(/^wss?:\/\//, socket => socket.close())
  await page.goto('/app/')
  await page.getByLabel('Display name', { exact: true }).fill('Test')
  await page.locator('#offline-form button').click()
  const backup = page.locator('#recovery-phrase-modal')
  await expect(backup).toBeVisible()
  await expect(backup.locator('.recovery-grid > div')).toHaveCount(12)
  const fits = (el: HTMLElement) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= window.innerWidth
  expect(await backup.evaluate(fits)).toBe(true)
  await page.locator('#recovery-phrase-skip').click()
  await expect(page.locator('#welcome-join')).toBeVisible()
  expect(await page.locator('#header').evaluate(fits)).toBe(true)
  await page.locator('#welcome-create').click()
  expect(await page.locator('#app-modal').evaluate(fits)).toBe(true)
  await page.locator('#modal-cancel-btn').click()
  await page.locator('[data-view="groups"]').click()
  await expect(page.locator('#create-group-btn')).toBeInViewport()
  // A signed-in user may also have a persona filter and sync indicators.
  await page.locator('#header').evaluate(header => {
    const filter = document.createElement('select')
    filter.className = 'persona-picker'
    filter.add(new Option('Example persona with a long name'))
    header.querySelector('#header-nav')!.after(filter)
    header.querySelectorAll('#relay-status, #vault-sync-status').forEach(el => el.removeAttribute('hidden'))
  })
  await expect(page.locator('[data-view="call-demo"]')).toBeInViewport({ timeout: 1000 })
  expect(await page.locator('#header').evaluate(fits)).toBe(true)
})
