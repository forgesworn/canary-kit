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
      page.on('pageerror',error => errors.push(error.message))
      page.on('request',req => {
        const url = new URL(req.url())
        if (url.origin !== origin || req.method() !== 'GET') {
          // Log the type and public endpoint only. Never print query strings or bodies.
          errors.push(`Unexpected ${req.method()} ${req.resourceType()} ${url.origin}/${url.pathname.split('/')[1]}`)
        }
      })
      const path = '/spoken-token/index.html'
      const response = await page.goto(origin + path)
      assert.equal(response.status(),200)
      await page.locator('#sample-a').filter({hasText:'inject micron'}).waitFor({timeout:5000})
      assert.equal(await page.locator('#sample-b').textContent(),'steak beef')
      await page.locator('a.brand').click()
      assert.equal(new URL(page.url()).pathname, path)
      if (process.env.SPOKEN_CAPTURE) await page.screenshot({path:process.env.SPOKEN_CAPTURE + engine.name() + width + '-initial.png',fullPage:true})
      await page.getByRole('button',{name:'Next interval'}).click()
      assert.notEqual(await page.locator('#sample-a').textContent(),'inject micron')
      const value = id => page.locator('#'+id).textContent()
      assert.equal(await value('candidates'),'3')
      assert.equal(await value('window'),'90 seconds')
      await page.selectOption('#mode','canary')
      await page.selectOption('#words','1')
      await page.fill('#roster','100')
      assert.equal(await value('candidates'),'603')
      assert.match(await value('chance'),/^25\.5/)
      await page.uncheck('#fallback')
      assert.equal(await value('candidates'),'600')
      await page.selectOption('#mode','identity')
      assert.equal(await value('candidates'),'300')
      await page.fill('#roster','101')
      assert.equal(await value('chance'),'—')
      await page.fill('#roster','1')
      await page.selectOption('#tolerance','0')
      await page.selectOption('#words','3')
      assert.equal(await value('bits'),'33.0')
      assert.equal(await value('window'),'30 seconds')
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true)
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
      assert.deepEqual(errors,[])
      if (process.env.SPOKEN_CAPTURE) await page.screenshot({path:process.env.SPOKEN_CAPTURE + engine.name() + width + '.png',fullPage:true})
      console.log(engine.name(),width,origin,'passed')
    } finally { await browser.close() }
  }
} finally {
  if (server) await server.close()
  if (outDir) await rm(outDir,{recursive:true,force:true})
}
