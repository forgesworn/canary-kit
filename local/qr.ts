import { drawCanvas, encode } from '@forgesworn/qr'
import { start, type Camera } from '@forgesworn/qr/camera'
declare const __CANARY_QR_WASM__: string

// A downloaded copy must work with no network or server.
const reader = () => Uint8Array.from(atob(__CANARY_QR_WASM__), c => c.charCodeAt(0))

export function drawQr(canvas: HTMLCanvasElement, payload: string, correction: 'L' | 'M' = 'M'): void {
  const qr = encode(payload, { ecc: correction, mode: /^[0-9A-Z $%*+./:-]+$/.test(payload) ? 'alphanumeric' : 'byte' })
  if (!canvas.getContext('2d')) throw new Error('QR display is unavailable. Use the setup words instead.')
  // 8 pixels a module with a 4 module quiet zone, black on white.
  drawCanvas(canvas, qr, { width: (qr.size + 8) * 8, margin: 4, dark: '#000', light: '#fff' })
}

export class QrScanner {
  private camera?: Camera
  private settle?: () => void
  private timeout?: ReturnType<typeof setTimeout>

  constructor(private video: HTMLVideoElement, private candidate: (data: string) => void, private failed: (message: string) => void) {}

  stop(): void {
    clearTimeout(this.timeout)
    this.camera?.stop()
    this.camera = undefined
    this.settle?.()
    this.settle = undefined
  }

  async start(facing: 'user' | 'environment' = 'environment', limitMs = 60_000): Promise<void> {
    if (!Number.isInteger(limitMs) || limitMs < 1000 || limitMs > 180_000) throw new Error('Invalid camera activity limit.')
    this.stop()
    return new Promise<void>((resolve, reject) => {
      this.settle = resolve
      let centre = false
      this.camera = start(this.video, text => this.candidate(text), {
        video: { facingMode: { ideal: facing } },
        wasm: reader(),
        interval: 150,
        maxSide: 960,
        onStream: () => {
          this.timeout = setTimeout(() => {
            this.stop()
            this.failed('Camera paused. Your saved setup is kept. Read again when both screens are ready.')
          }, limitMs)
          this.settle = undefined
          resolve()
        },
        onError: error => {
          const opening = !!this.settle
          this.settle = undefined
          this.stop()
          if (opening) reject(error)
          else this.failed('Could not read the camera. Type the setup words instead.')
        },
        // After a miss, try the original centre pixels on the next frame.
        onFrame: frame => { centre = !centre && !frame.hits.length },
        region: ({ videoWidth, videoHeight }) => {
          if (!centre) return
          const side = Math.min(videoWidth, videoHeight)
          return { sx: (videoWidth - side) / 2, sy: (videoHeight - side) / 2, sw: side, sh: side }
        },
      })
    })
  }
}
