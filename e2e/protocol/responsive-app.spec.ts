import { test, expect, type Page } from '@playwright/test'
import { addSimulatedMembers } from '../helpers.js'

async function start(page: Page) {
  await page.routeWebSocket(/.*/, socket => socket.close())
  await page.route('https://**/*', route => route.abort())
  await page.goto('/app/index.html')
  await page.locator('#offline-name').fill('Robin')
  await page.locator('#offline-form button').click()
  await page.locator('#recovery-phrase-skip').click()
}

async function bounds(page: Page, selector: string) {
  return page.locator(selector).evaluate(el => {
    const { top, left, right, bottom, width, height } = el.getBoundingClientRect()
    return { top, left, right, bottom, width, height }
  })
}

test('start and join actions stay in reach on short and wide displays', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/app/')
  await page.locator('#login-signet').waitFor()
  await page.evaluate(() => document.fonts.ready)
  expect.soft(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(768)
  await page.setViewportSize({ width: 1920, height: 1080 })
  expect.soft((await bounds(page, '.start-main')).width).toBeGreaterThan(1360)
  await page.setViewportSize({ width: 320, height: 640 })
  expect.soft((await bounds(page, '#name-note')).bottom).toBeLessThanOrEqual(640)
  await start(page)
  expect.soft((await bounds(page, '#welcome-join')).bottom).toBeLessThanOrEqual(640)
  await page.setViewportSize({ width: 1366, height: 768 })
  expect((await bounds(page, '.welcome')).width).toBeGreaterThan(800)
})

test('use the available width for both sides of a call and keep check-ins above the map', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await start(page)
  await page.locator('#welcome-create').click()
  await page.locator('[name=name]').fill('Family')
  await page.locator('#modal-form button[type=submit]').click()
  await addSimulatedMembers(page, 3)
  await page.locator('.verify-member-btn').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [1920, 1366, 1024, 800, 390, 320]) {
    await page.setViewportSize({ width, height: 768 })
    const phrase = await bounds(page, '#hero-reveal-btn')
    const caller = await bounds(page, '.verify-member-btn:first-child')
    expect.soft(caller.bottom, String(width)).toBeLessThanOrEqual(width === 320 ? 700 : 768)
    if (width >= 800) {
      expect.soft(phrase.right, String(width)).toBeLessThan(caller.left)
      expect.soft((await bounds(page, '#content')).right).toBeGreaterThan(width * .96)
    }
    if (width >= 1366) expect.soft((await bounds(page, '#checkin-btn')).bottom).toBeLessThanOrEqual(768)
    if (width <= 1366) expect.soft((await bounds(page, '#checkin-btn')).bottom).toBeLessThan((await bounds(page, '#beacon-map')).top)
    const spills = await page.locator('#header,#content,.panel,.hero,.segmented,.segmented__btn,.hero__group,.verify-member-list').evaluateAll(els =>
      els.filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1).map(el => el.id || el.className))
    expect.soft(spills, String(width)).toEqual([])
  }
  await page.locator('#hero-settings-btn').click()
  await expect(page.locator('#settings-toggle')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#settings-name')).toBeInViewport()
  await page.locator('#settings-toggle').click()
  await page.getByRole('button', { name: 'Groups', exact: true }).click()
  await expect(page.locator('#create-group-btn')).toBeInViewport()
  await expect(page.locator('#content')).toHaveJSProperty('inert', true)
  await page.keyboard.press('Escape')
  await expect(page.locator('#content')).toHaveJSProperty('inert', false)
  await expect(page.locator('#sidebar')).not.toBeInViewport({ timeout: 1500 })
  await page.locator('[data-view=groups]').click()
  await page.locator('#sync-groups-btn').click()
  await expect(page.locator('[data-view=groups]')).toBeFocused()
  await page.locator('[data-view=call-demo]').click()
  await expect(page.locator('.call-sim')).toBeInViewport()
  await page.locator('[data-view=identities]').click()
  await expect(page.locator('#id-new-name')).toBeInViewport()
  await expect(page.locator('.id-master__stats')).toContainText('Recovery phrase available')
  await page.locator('#id-recovery-guide summary').click()
  await expect(page.locator('.id-choice')).toBeVisible()
  await page.locator('[data-view=groups]').click()
  await expect(page.locator('#sidebar-overlay')).toBeHidden()
  await expect(page.locator('#hero-word')).toHaveClass(/masked/)
})

test('check-in explains ongoing updates and offers a stop control without waiting for a position', async ({ page }) => {
  await start(page)
  await page.evaluate(() => {
    const geo = navigator.geolocation
    const pending: PositionCallback[] = []
    geo.watchPosition = callback => { pending.push(callback); return 37 }
    navigator.geolocation.clearWatch = () => {}
    geo.getCurrentPosition = callback => { pending.push(callback) }
    Object.assign(geo, {
      deliver: () => Promise.all(pending.map(cb => cb({ coords: { latitude: 0, longitude: 0 } } as GeolocationPosition))),
    })
  })
  const deliver = () => page.evaluate(() => (navigator.geolocation as Geolocation & { deliver(): Promise<void[]> }).deliver())
  await page.locator('#welcome-create').click()
  await page.locator('[name=name]').fill('Family')
  await page.locator('#modal-form button[type=submit]').click()
  await expect(page.locator('#checkin-btn')).toHaveAccessibleDescription(/location updates/)
  await page.locator('#checkin-btn').click()
  const toggle = page.locator('#beacon-toggle-btn')
  await expect(toggle).toHaveText('Stop sharing')
  await expect(page.locator('#beacon-share-note')).toContainText('Family')
  await page.locator('#create-group-btn').click()
  await page.locator('[name=name]').fill('Friends')
  await page.locator('#modal-form button[type=submit]').click()
  await expect(page.locator('#checkin-btn')).toHaveAccessibleDescription(/Family/)
  await page.locator('[data-beacon-precision="4"]').click()
  await expect(page.locator('[data-beacon-precision="4"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#beacon-share-note')).toContainText('Family')
  await expect(page.locator('#beacon-share-note')).toContainText('Friends')
  // A late fix for Family must never appear on the Friends map.
  await deliver()
  await expect.soft(page.locator('#beacon-list')).toContainText('No beacons yet')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('[data-view=groups]').click()
  await page.locator('[data-group-id]').filter({ hasText: 'Family' }).click()
  await expect(page.locator('#group-title')).toHaveText('Family')
  await expect.soft(page.locator('#content')).toBeFocused()
  await expect(page.locator('#sidebar-overlay')).toBeHidden()
  await expect(page.locator('#content')).toHaveJSProperty('inert', false)
  await expect(page.locator('#hero-reveal-btn')).toBeInViewport()
  await deliver()
  await expect(page.locator('#beacon-list')).not.toContainText('No beacons yet')
  await page.locator('[data-view=groups]').click()
  await page.locator('[data-group-id]').filter({ hasText: 'Friends' }).click()
  await expect(page.locator('#group-title')).toHaveText('Friends')
  await toggle.click()
  await page.locator('[data-view=groups]').click()
  await page.locator('[data-group-id]').filter({ hasText: 'Family' }).click()
  await expect(page.locator('#group-title')).toHaveText('Family')
  await deliver()
  await expect(page.locator('#beacon-list')).toContainText('No beacons yet')
  await expect(toggle).toHaveText('Share location')
  await expect(page.locator('#beacon-share-note')).toBeHidden()
  await expect(page.locator('#checkin-btn')).toHaveAccessibleDescription(/starts location updates/)
  await page.evaluate(() => {
    navigator.geolocation.watchPosition = (_, error) => {
      queueMicrotask(() => error?.({ code: 1 } as GeolocationPositionError))
      return 38
    }
  })
  await toggle.click()
  await expect(page.locator('.toast').filter({ hasText: 'Location permission denied' })).toBeVisible()
  await expect(toggle).toHaveText('Share location')
})
