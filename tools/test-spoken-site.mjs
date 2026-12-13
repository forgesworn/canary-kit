import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { build, preview } from 'vite'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const publicRoot = process.env.SPOKEN_SITE_URL
const outDir = publicRoot ? undefined : await mkdtemp(join(tmpdir(),'spoken-site-'))
let server
try {
  if (outDir) {
    const config = { configFile: 'vite.config.ts', build: {outDir}, logLevel: 'error' }
    await build(config)
    server = await preview({ ...config, preview: {host: '127.0.0.1', port: 0, open: false} })
  }
  const origin = new URL(publicRoot ?? server.resolvedUrls.local[0]).origin
  const targets = [[chromium,1280],[chromium,375]]
  if (process.env.SPOKEN_CHROMIUM_ONLY !== '1') targets.push([webkit,375])
  for (const [engine,width] of targets) {
    const browser = await engine.launch({timeout:30000})
    try {
      const page = await browser.newPage({viewport:{width,height:850}})
      const errors = []
      const unexpected = []
      page.on('pageerror',error => errors.push(error.message))
      page.on('request',req => {
        const url = new URL(req.url())
        if (url.origin !== origin || req.method() !== 'GET') unexpected.push(req)
      })
      const path = '/spoken-token/index.html'
      const response = await page.goto(origin + path)
      assert.equal(response.status(),200)
      await page.locator('#sample-a').filter({hasText:'inject micron'}).waitFor({timeout:5000})
      assert.equal(await page.locator('#sample-b').textContent(),'steak beef')
      // Reproduce an edge-injected script without contacting any other host.
      const probe = 'https://analytics.invalid/beacon.min.js/v0123456789abcdef0123456789abcdef'
      if (outDir && engine === chromium) {
        let intercepted = false
        await page.route(probe, route => { intercepted = true; return route.abort() })
        const failed = page.waitForEvent('requestfailed', { predicate: req => req.url() === probe, timeout: 5000 })
        await page.evaluate(src => {
          const script = document.createElement('script')
          script.src = src
          document.head.append(script)
        }, probe)
        assert.equal((await failed).failure()?.errorText, 'csp')
        assert.equal(intercepted, false, 'The script reached the network interceptor')
      }
      await page.locator('a.brand').click()
      assert.equal(new URL(page.url()).pathname, path)
      if (process.env.SPOKEN_CAPTURE) await page.screenshot({path:process.env.SPOKEN_CAPTURE + engine.name() + width + '-initial.png',fullPage:true})
      await page.getByRole('button',{name:'Next interval'}).click()
      assert.notEqual(await page.locator('#sample-a').textContent(),'inject micron')
      const value = id => page.locator('#'+id).textContent()
      assert.equal(await value('candidates'),'3')
      assert.equal(await value('window'),'90 seconds')
      assert.equal(await value('chance'),'1 in 1.4 million')
      // The tiny percentage that prompted the change, three words over five intervals.
      await page.selectOption('#words','3')
      await page.selectOption('#tolerance','2')
      assert.equal(await value('chance'),'1 in 1.72 billion')
      assert.equal(await value('limited'),'1 in 573 million')
      assert.equal(await value('daily'),'99.35%')
      assert.equal(await value('alternative'),'With 4 words, the 24-hour chance is 0.25%.')
      assert.match(await value('volume'),/8.64 billion/)
      await page.selectOption('#pace','24')
      assert.equal(await value('daily'),'0.14%')
      await page.selectOption('#pace','86400')
      await page.selectOption('#words','4')
      assert.equal(await value('daily'),'0.25%')
      assert.equal(await value('alternative'),'With 3 words, the 24-hour chance is 99.35%.')
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true)
      await page.selectOption('#tolerance','1')
      await page.selectOption('#mode','canary')
      await page.selectOption('#words','1')
      await page.fill('#roster','100')
      assert.equal(await value('candidates'),'603')
      assert.equal(await value('chance'),'25.51%')
      assert.equal(await value('daily'),'Over 99.99%')
      await page.uncheck('#fallback')
      assert.equal(await value('candidates'),'600')
      await page.selectOption('#mode','identity')
      assert.equal(await value('candidates'),'300')
      await page.fill('#roster','101')
      for (const id of ['chance','daily','limited','volume','alternative']) assert.equal(await value(id),'—')
      await page.fill('#roster','1')
      await page.selectOption('#tolerance','0')
      await page.selectOption('#words','3')
      assert.equal(await value('bits'),'33.0')
      assert.equal(await value('window'),'30 seconds')
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true)
      await page.goto(origin + path + '?words=3&tolerance=2#odds')
      assert.equal(await value('settings'),'3 words · 5 accepted intervals')
      assert.equal(await page.locator('#odds:target').count(),1)
      assert.equal(await value('chance'),'1 in 1.72 billion')
      assert.equal(await value('daily'),'99.35%')
      assert.match(await value('volume'),/once a second/i)
      await page.goto(origin + path + '?words=0&tolerance=99#calculator')
      assert.equal(await value('chance'),'1 in 1.4 million')
      // Some hosts serve the main app shell for a directory URL. Follow
      // its recovery path and make sure a calculator fragment survives.
      if (outDir) {
        // The unversioned script was once cached as the host's HTML fallback.
        await page.route(origin + '/spoken-token/theme-init.js', route =>
          route.fulfill({contentType:'text/html', body:'<!doctype html>'}))
        await page.route(origin + '/spoken-token/', async route => {
          const response = await page.request.get(origin + '/index.html')
          await route.fulfill({response})
        })
      }
      await page.goto(origin + '/spoken-token/#calculator', {waitUntil:'commit'})
      await page.locator('#calculator').waitFor({timeout:5000})
      assert.equal(new URL(page.url()).hash,'#calculator')
      await page.waitForLoadState('load')
      for (const req of unexpected) {
        // Chromium reports a request event even when the document policy
        // blocks a script before the network. Pending requests, DNS errors,
        // successful responses and every non-GET must still fail.
        const url = new URL(req.url())
        const beaconPath = /^\/beacon\.min\.js(?:\/v[a-f0-9]{16,128})?$/.test(url.pathname)
        const injected = beaconPath && (publicRoot
          ? url.origin === 'https://static.cloudflareinsights.com'
          : req.url() === probe)
        const reason = req.failure()?.errorText
        const state = reason ?? 'pending or delivered'
        console.log('Network check', req.method(), url.origin, 'beacon path', beaconPath, 'result', state)
        if (injected && req.method() === 'GET' && req.resourceType() === 'script' &&
            reason === 'csp') {
          console.log('Content Security Policy blocked the injected script before fetch')
          continue
        }
        errors.push(`Unexpected ${req.method()} ${req.resourceType()} ${url.origin}/${url.pathname.split('/')[1]}`)
      }
      assert.deepEqual(errors,[])
      if (process.env.SPOKEN_CAPTURE) await page.screenshot({path:process.env.SPOKEN_CAPTURE + engine.name() + width + '.png',fullPage:true})
      if (engine === chromium && width === 375) {
        const context = await browser.newContext({ viewport: { width: 375, height: 844 } })
        const home = await context.newPage()
        home.setDefaultTimeout(12000)
        await home.goto(origin + '/')
        await home.getByRole('link', { name: 'Open Canary', exact: true }).waitFor()
        assert.equal(await home.locator('#app, #login-signet').count(), 0)
        await home.locator('.illustration img').evaluate(img => img.decode())
        await home.getByLabel('Try a mismatch').check()
        assert.equal(await home.locator('p.different').isVisible(), true)
        assert.equal(await home.evaluate(() => document.body.scrollWidth <= innerWidth), true)
        if (outDir) {
          // The production host may answer a directory request with root HTML.
          await home.route(origin + '/app/', async route => {
            await route.fulfill({ response: await home.request.get(origin + '/index.html') })
          })
        }
        await home.getByRole('link', { name: 'Open Canary', exact: true }).click()
        await home.locator('#login-signet').waitFor()
        assert.match(new URL(home.url()).pathname, /^\/app\/(?:index\.html)?$/)
        await home.locator('.start .songbird img').evaluate(img => img.decode())
        const manifest = await (await home.request.get(origin + '/manifest.json')).json()
        assert.equal(new URL(manifest.start_url, origin).pathname, '/app/index.html')
        if (outDir) {
          await home.waitForFunction(() => navigator.serviceWorker.controller !== null)
          const worker = new URL(await home.evaluate(() => navigator.serviceWorker.controller.scriptURL))
          assert.match(worker.searchParams.get('v') ?? '', /^canary-site-[a-f0-9]{16}$/)
          const cachedPaths = await home.evaluate(async () => {
            const cache = await caches.open(new URL(navigator.serviceWorker.controller.scriptURL).searchParams.get('v'))
            return (await cache.keys()).map(request => new URL(request.url).pathname)
          })
          assert.ok(cachedPaths.some(path => path.startsWith('/assets/maplibre-gl-worker-')), 'Missing map worker module')
          await context.setOffline(true)
          await home.goto(origin + '/app/index.html')
          await home.locator('#login-signet').waitFor()
          await home.goto(origin + '/')
          await home.getByRole('link', { name: 'Open Canary', exact: true }).waitFor()
          await home.goto(origin + path + '?words=3&tolerance=2#odds')
          await home.getByText('1 in 1.72 billion', { exact: true }).waitFor()
          await context.setOffline(false)
        }
        await context.close()
        console.log('Canary homepage, practice call and separate app passed')
      }
      console.log(engine.name(),width,origin,'passed')
    } finally { await browser.close() }
  }
} finally {
  if (server) await server.close()
  if (outDir) await rm(outDir,{recursive:true,force:true})
}
