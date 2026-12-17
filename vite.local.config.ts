import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  root: 'local',
  define: {
    __CANARY_QR_WASM__: JSON.stringify(readFileSync(new URL(import.meta.resolve('@forgesworn/qr/qr.wasm'))).toString('base64')),
  },
  base: './',
  plugins: [viteSingleFile()],
  build: {
    outDir: resolve(import.meta.dirname, 'dist-local'),
    emptyOutDir: true,
    target: 'es2022',
    modulePreload: false,
  },
})
