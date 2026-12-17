import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export default defineConfig({
  root: 'app/app',
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')).version),
  },

  resolve: {
    alias: {
      'canary-kit/wordlist':  resolve(__dirname, 'src/wordlist.ts'),
      'canary-kit/nostr':     resolve(__dirname, 'src/nostr.ts'),
      'canary-kit/beacon':    resolve(__dirname, 'src/beacon.ts'),
      'canary-kit/token':     resolve(__dirname, 'src/token.ts'),
      'canary-kit/encoding':  resolve(__dirname, 'src/encoding.ts'),
      'canary-kit/session':   resolve(__dirname, 'src/session.ts'),
      'canary-kit/sync':      resolve(__dirname, 'src/sync.ts'),
      'canary-kit/crypto':    resolve(__dirname, 'src/crypto.ts'),
      'canary-kit':           resolve(__dirname, 'src/index.ts'),
    },
  },

  plugins: [viteSingleFile(), {
    name: 'canary-singlefile-policy',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = bundle['index.html']
        if (html?.type !== 'asset') throw new Error('Missing standalone app')
        const page = String(html.source)
          .replace(/<script src="\.\.\/[^"]+"><\/script>/g, '')
          .replace(/<link rel="(?:manifest|icon|apple-touch-icon)"[^>]+>/g, '')
          .replace(/^[ \t]+$/gm, '')
        const script = page.match(/<script type="module"[^>]*>([\s\S]*?)<\/script>/)?.[1]
        if (!script) throw new Error('Missing standalone script')
        const hash = createHash('sha256').update(script).digest('base64')
        html.source = page
          .replace("script-src 'self' 'wasm-unsafe-eval'", `script-src 'sha256-${hash}' 'wasm-unsafe-eval'; font-src data:`)
          .replace("connect-src 'self'", "connect-src 'self' data:")
      },
    },
  }],

  build: {
    outDir: resolve(__dirname, 'dist-single'),
    emptyOutDir: true,
    rollupOptions: {
      // Exclude MapLibre from the single-file bundle — it's lazy-loaded from
      // CDN when online. Keeps canary.html small for Signal/USB/airgapped use.
      external: ['maplibre-gl', 'maplibre-gl/dist/maplibre-gl.css', 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'],
    },
  },
})
