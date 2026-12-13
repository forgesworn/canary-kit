import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8'))

export default defineConfig({
  // Source root is app/ — Vite looks for index.html here
  root: 'app',

  // Relative base so the build works on GitHub Pages and via file://
  base: './',

  // Give each build an offline copy of the site and its dependencies.
  plugins: [{
    name: 'canary-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const assets = Object.keys(bundle).filter(file => file.startsWith('assets/')).sort()
        const digest = createHash('sha256').update(JSON.stringify(assets))
        for (const file of Object.values(bundle)) {
          if (file.type === 'asset' && file.fileName.endsWith('.html')) digest.update(file.source)
        }
        const worker = readFileSync(resolve(__dirname, 'app/sw.js'), 'utf8')
        digest.update(worker).update(readFileSync(resolve(__dirname, 'app/public/sw-register.js')))
        const cache = 'canary-site-' + digest.digest('hex').slice(0, 16)
        // The edge caches even unversioned JavaScript. Carry the build ID
        // through registration so a new document installs its own worker.
        const app = bundle['app/index.html']
        if (app?.type !== 'asset') throw new Error('Missing app document')
        app.source = String(app.source).replace('sw-register.js?v=2', 'sw-register.js?v=' + cache)
        const source = 'self.canaryBuild = ' + JSON.stringify({ cache, assets }) + '\n' + worker
        this.emitFile({ type: 'asset', fileName: 'sw.js', source })
      },
    },
  }],

  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },

  resolve: {
    alias: {
      // Map canary-kit subpath imports to local src/ during development,
      // avoiding the need to build the library first.
      'canary-kit/wordlist':  resolve(__dirname, 'src/wordlist.ts'),
      'canary-kit/nostr':     resolve(__dirname, 'src/nostr.ts'),
      'canary-kit/beacon':    resolve(__dirname, 'src/beacon.ts'),
      'canary-kit/token':     resolve(__dirname, 'src/token.ts'),
      'canary-kit/encoding':  resolve(__dirname, 'src/encoding.ts'),
      'canary-kit/session':   resolve(__dirname, 'src/session.ts'),
      'canary-kit/sync':      resolve(__dirname, 'src/sync.ts'),
      'canary-kit/crypto':    resolve(__dirname, 'src/crypto.ts'),
      // Root export must come last (longest-match-first is not guaranteed)
      'canary-kit':           resolve(__dirname, 'src/index.ts'),
    },
  },

  build: {
    rolldownOptions: {
      input: {
        landing: resolve(__dirname, 'app/index.html'),
        canary: resolve(__dirname, 'app/app/index.html'),
        protocol: resolve(__dirname, 'app/spoken-token/index.html'),
      },
    },
    // Output into docs/ so GitHub Pages can serve it from the repo root
    outDir: resolve(__dirname, 'docs'),

    // Don't wipe docs/ — it contains docs/record/ (demo recording scripts).
    emptyOutDir: false,
  },
})
