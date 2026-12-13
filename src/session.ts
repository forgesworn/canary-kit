import { verifyDirectionalPair } from 'spoken-token'
import { bytesToHex, hmacSha256, hexToBytes, concatBytes, timingSafeStringEqual } from './crypto.js'
import { encodeToken } from './encoding.js'
import {
  MAX_TOLERANCE,
  deriveDirectionalPair,
  type TokenVerifyResult,
  type DirectionalPair,
} from './token.js'
import type { TokenEncoding } from './encoding.js'

const encoder = new TextEncoder()

function counterBe32(counter: number): Uint8Array {
  const buf = new Uint8Array(4)
  new DataView(buf.buffer).setUint32(0, counter, false)
  return buf
}

/**
 * Generate a cryptographically secure 256-bit seed.
 * Uses the global `crypto.getRandomValues` (Web Crypto API).
 *
 * @returns A 32-byte Uint8Array containing cryptographically secure random bytes.
 */
export function generateSeed(): Uint8Array {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return bytes
}

/**
 * Derive a seed deterministically from a master key and string components.
 *
 * Algorithm: HMAC-SHA256(masterKey, utf8(components[0]) || 0x00 || utf8(components[1]) || ...)
 *
 * Null-byte separators prevent concatenation ambiguity.
 *
 * @param masterKey - Master key (hex string or Uint8Array, minimum 16 bytes).
 * @param components - One or more string components for domain separation.
 * @returns A deterministic 32-byte seed derived via HMAC-SHA256.
 * @throws {RangeError} If master key is shorter than 16 bytes.
 */
export function deriveSeed(
  masterKey: Uint8Array | string,
  ...components: string[]
): Uint8Array {
  const key = typeof masterKey === 'string' ? hexToBytes(masterKey) : masterKey
  if (key.length < 16) {
    throw new RangeError(`Master key must be at least 16 bytes, got ${key.length}`)
  }
  const parts: Uint8Array[] = []
  for (let i = 0; i < components.length; i++) {
    if (i > 0) parts.push(new Uint8Array([0x00]))
    parts.push(encoder.encode(components[i]))
  }
  return hmacSha256(key, concatBytes(...parts))
}

/** Named session preset identifier. */
export type SessionPresetName = 'call' | 'call-v2' | 'handoff'

/** A session preset — pre-configured settings for a specific use case. */
export interface SessionPreset {
  /** Words per token. */
  wordCount: number
  /** Rotation interval in seconds (0 = fixed counter). */
  rotationSeconds: number
  /** Counter tolerance window. */
  tolerance: number
  /** Whether this is a directional (two-party) preset. */
  directional: boolean
  /** Human-readable description. */
  description: string
}

/**
 * Built-in session presets for directional verification.
 *
 * | Preset    | Words | Rotation   | Tolerance | Use case                     |
 * |-----------|-------|------------|-----------|------------------------------|
 * | `call`    | 1     | 30 seconds | 1         | Phone verification           |
 * | `call-v2` | 2     | 30 seconds | 1         | Two-word call check          |
 * | `handoff` | 1     | fixed      | 0         | Physical handoff (rideshare) |
 */
export const SESSION_PRESETS: Readonly<Record<SessionPresetName, Readonly<SessionPreset>>> = Object.freeze({
  call: Object.freeze({
    wordCount: 1,
    rotationSeconds: 30,
    tolerance: 1,
    directional: true,
    description: 'Legacy one-word call check. A match alone cannot rule out live relay.',
  }),
  'call-v2': Object.freeze({
    wordCount: 2,
    rotationSeconds: 30,
    tolerance: 1,
    directional: true,
    description: 'Two-word call check. Rejects ambiguous matches. Allow up to 90 seconds of replay.',
  }),
  handoff: Object.freeze({
    wordCount: 1,
    rotationSeconds: 0,
    tolerance: 0,
    directional: true,
    description:
      'Physical handoff verification for rideshare, delivery, and task completion. ' +
      'Use verifyOnce with durable atomic storage and a unique counter per event.',
  }),
})

/** Configuration for creating a directional verification session. */
export interface SessionConfig {
  /** Shared secret (hex string or Uint8Array). */
  secret: Uint8Array | string
  /** Namespace prefix for context strings (e.g. 'aviva', 'dispatch'). */
  namespace: string
  /** The two roles in the session (e.g. ['caller', 'agent']). */
  roles: [string, string]
  /** Which role I am. */
  myRole: string
  /** Rotation interval in seconds (default: 30). */
  rotationSeconds?: number
  /** Token encoding (default: words, count from preset or 1). */
  encoding?: TokenEncoding
  /** Counter tolerance window (default: from preset or 0). */
  tolerance?: number
  /**
   * Their identity string for duress detection (e.g. customer ID).
   *
   * **WARNING:** When omitted, duress detection is completely disabled —
   * a duress token from the other party will return `'invalid'` instead of
   * `'duress'`. If duress detection is safety-critical for your use case,
   * always provide this field.
   */
  theirIdentity?: string
  /** Local label used by myDuressToken. Must match the peer’s theirIdentity. */
  myIdentity?: string
  /** Supplies defaults. Explicit rotationSeconds, tolerance and encoding take precedence. */
  preset?: SessionPresetName
  /** Fixed counter for single-use / handoff mode (ignores time-based rotation). */
  counter?: number
}

/** A role-aware, time-managed session for two-party verification. */
export interface Session {
  /** Get the current counter (time-based or fixed). */
  counter(nowSec?: number): number
  /** Get the token I speak to prove my identity. */
  myToken(nowSec?: number): string
  /** Local duress phrase. Requires myIdentity and peer configuration. */
  myDuressToken(nowSec?: number): string
  /** Get the token I expect to hear from the other party. */
  theirToken(nowSec?: number): string
  /** Verify a word spoken to me against the other party's context. */
  verify(spoken: string, nowSec?: number): TokenVerifyResult
  /** Fixed counter, zero tolerance. Consume must atomically insert the opaque key once. */
  verifyOnce(spoken: string, consume: (key: string) => boolean | Promise<boolean>): Promise<TokenVerifyResult>
  /** Get both tokens at once, keyed by role name. */
  pair(nowSec?: number): DirectionalPair
}

/**
 * Create a directional verification session.
 *
 * Wraps the low-level token API with role awareness, time management,
 * and optional duress detection.
 *
 * @param config - Session configuration including secret, namespace, roles, and optional preset.
 * @returns A {@link Session} object with `myToken()`, `theirToken()`, `verify()`, `counter()`, and `pair()` methods.
 * @throws {Error} If namespace is empty or contains null bytes, roles are invalid, or myRole is not in roles.
 *
 * @example
 * ```ts
 * const session = createSession({
 *   secret: sharedSeed,
 *   namespace: 'aviva',
 *   roles: ['caller', 'agent'],
 *   myRole: 'agent',
 *   preset: 'call',
 * })
 * session.myToken()     // word I speak
 * session.theirToken()  // word I expect to hear
 * ```
 */
export function createSession(config: SessionConfig): Session {
  if (config.preset !== undefined &&
    (typeof config.preset !== 'string' || !Object.hasOwn(SESSION_PRESETS, config.preset))) {
    throw new Error('Unknown session preset')
  }
  const modern = config.preset === 'call-v2'
  const preset = config.preset ? SESSION_PRESETS[config.preset] : undefined
  const rotationSeconds = config.rotationSeconds ?? preset?.rotationSeconds ?? 30
  const tolerance = config.tolerance ?? preset?.tolerance ?? 0
  const wordCount = preset?.wordCount ?? 1
  const encoding: TokenEncoding = config.encoding ?? { format: 'words', count: wordCount }

  for (const label of [config.myIdentity, config.theirIdentity]) {
    if (label !== undefined && (typeof label !== 'string' || !label.trim() || label.includes('\0'))) {
      throw new Error('Identity must be a non-empty string without null bytes')
    }
  }
  if (!config.namespace?.trim()) {
    throw new Error('namespace must be a non-empty string')
  }
  if (config.namespace.includes('\0')) {
    throw new Error('namespace must not contain null bytes')
  }
  if (!config.roles[0]?.trim() || !config.roles[1]?.trim()) {
    throw new Error('Both roles must be non-empty strings')
  }
  if (config.roles[0].includes('\0') || config.roles[1].includes('\0')) {
    throw new Error('Roles must not contain null bytes')
  }
  if (config.roles[0] === config.roles[1]) {
    throw new Error(`Roles must be distinct, got ["${config.roles[0]}", "${config.roles[1]}"]`)
  }
  if (config.myRole !== config.roles[0] && config.myRole !== config.roles[1]) {
    throw new Error(`myRole "${config.myRole}" is not one of the configured roles ["${config.roles[0]}", "${config.roles[1]}"]`)
  }
  if (!Number.isInteger(rotationSeconds) || rotationSeconds < 0) {
    throw new RangeError(`rotationSeconds must be a non-negative integer, got ${rotationSeconds}`)
  }
  if (!Number.isInteger(tolerance) || tolerance < 0) {
    throw new RangeError(`tolerance must be a non-negative integer, got ${tolerance}`)
  }
  if (tolerance > MAX_TOLERANCE) {
    throw new RangeError(`tolerance must be <= ${MAX_TOLERANCE}, got ${tolerance}`)
  }
  if (rotationSeconds === 0 && config.counter === undefined) {
    throw new Error('Fixed counter mode (rotationSeconds=0) requires config.counter')
  }
  if (rotationSeconds === 0 && config.counter !== undefined) {
    if (!Number.isInteger(config.counter) || config.counter < 0 || config.counter > 0xFFFFFFFF) {
      throw new RangeError(`counter must be an integer 0–${0xFFFFFFFF}, got ${config.counter}`)
    }
  }
  if (rotationSeconds > 0 && config.counter !== undefined) {
    throw new Error('counter must not be set when rotationSeconds > 0 (counter is derived from time)')
  }

  const secret = typeof config.secret === 'string' ? hexToBytes(config.secret) : config.secret
  const theirRole = config.roles[0] === config.myRole ? config.roles[1] : config.roles[0]
  if (secret.length < 16) throw new RangeError('Secret must be at least 16 bytes')
  // Snapshot the event and role labels so that later mutation cannot change
  // which event a successful asynchronous verification consumes.
  config = { ...config, roles: [config.roles[0], config.roles[1]] }

  function duress(role: string, identity: string, counter: number): string {
    // Centre collision avoidance on the candidate, exactly as the speaker does.
    const forbidden = new Set<string>()
    const hi = Math.min(0xFFFFFFFF, counter + 2 * tolerance)
    for (let t = Math.max(0, counter - 2 * tolerance); t <= hi; t++) {
      const pair = deriveDirectionalPair(secret, config.namespace, config.roles, t, encoding)
      forbidden.add(pair[role])
      if (modern) forbidden.add(pair[role === theirRole ? config.myRole : theirRole])
    }
    const context = modern
      ? `pair-v2\0${config.namespace}\0${role}\0duress`
      : `pair:${config.namespace}:${role}:duress`
    const data = concatBytes(encoder.encode(context + '\0' + identity), counterBe32(counter))
    for (let suffix = 0; suffix <= 255; suffix++) {
      const input = suffix === 0 ? data : concatBytes(data, new Uint8Array([suffix]))
      const token = encodeToken(hmacSha256(secret, input), encoding)
      if (!forbidden.has(token)) return token
    }
    throw new Error('Cannot derive an unambiguous duress token')
  }

  const isFixedCounter = rotationSeconds === 0

  function getCounter(nowSec?: number): number {
    if (isFixedCounter) {
      if (config.counter === undefined) {
        throw new Error('Fixed counter mode (rotationSeconds=0) requires config.counter')
      }
      return config.counter
    }
    const t = nowSec ?? Math.floor(Date.now() / 1000)
    const counter = Math.floor(t / rotationSeconds)
    if (!Number.isInteger(counter) || counter < 0 || counter > 0xFFFFFFFF) {
      throw new RangeError('Time must produce a uint32 counter')
    }
    return counter
  }

  const session: Session = {
    counter: getCounter,

    myToken(nowSec?: number): string {
      return deriveDirectionalPair(secret, config.namespace, config.roles, getCounter(nowSec), encoding)[config.myRole]
    },

    myDuressToken(nowSec?: number): string {
      if (!config.myIdentity) throw new Error('Set myIdentity to derive a duress token')
      return duress(config.myRole, config.myIdentity, getCounter(nowSec))
    },

    theirToken(nowSec?: number): string {
      return deriveDirectionalPair(secret, config.namespace, config.roles, getCounter(nowSec), encoding)[theirRole]
    },

    verify(spoken: string, nowSec?: number): TokenVerifyResult {
      const normalised = spoken.toLowerCase().trim().replace(/\s+/g, ' ')
      const c = getCounter(nowSec)
      const lo = Math.max(0, c - tolerance)
      const hi = Math.min(0xFFFFFFFF, c + tolerance)

      let normalMatch = false
      if (modern) {
        normalMatch = verifyDirectionalPair(secret, config.namespace, config.roles, c, spoken,
          { expectedRole: theirRole, encoding, tolerance }).status === 'valid'
      } else {
        for (let t = lo; t <= hi; t++) {
          const pair = deriveDirectionalPair(secret, config.namespace, config.roles, t, encoding)
          if (timingSafeStringEqual(normalised, pair[theirRole])) normalMatch = true
        }
      }

      if (config.theirIdentity) {
        let signal = false
        for (let t = lo; t <= hi; t++) {
          const token = duress(theirRole, config.theirIdentity, t)
          if (timingSafeStringEqual(normalised, token)) signal = true
        }
        if (signal) return { status: 'duress', identities: [config.theirIdentity] }
      }
      return { status: normalMatch ? 'valid' : 'invalid' }
    },

    async verifyOnce(spoken, consume) {
      if (!isFixedCounter || tolerance !== 0) {
        throw new Error('verifyOnce requires a fixed counter and zero tolerance')
      }
      // A fixed handoff must never consume the verifier’s own phrase, even
      // if a short encoding maps both roles to the same spoken value.
      const normalised = spoken.toLowerCase().trim().replace(/\s+/g, ' ')
      const reflected = timingSafeStringEqual(normalised, session.myToken())
      const result = session.verify(spoken)
      if (reflected || result.status === 'invalid') return { status: 'invalid' }
      // Both normal and duress outcomes spend the same event in this direction.
      const scope = encoder.encode(`canary:consume:v1\0${config.namespace}\0${theirRole}\0`)
      const key = bytesToHex(hmacSha256(secret, concatBytes(scope, counterBe32(getCounter()))))
      return await consume(key) === true ? result : { status: 'invalid' }
    },

    pair(nowSec?: number): DirectionalPair {
      return deriveDirectionalPair(secret, config.namespace, config.roles, getCounter(nowSec), encoding)
    },
  }
  return session
}
