# canary-kit

**Nostr:** [`npub1mgvlrnf5hm9yf0n5mf9nqmvarhvxkc6remu5ec3vf8r0txqkuk7su0e7q2`](https://njump.me/npub1mgvlrnf5hm9yf0n5mf9nqmvarhvxkc6remu5ec3vf8r0txqkuk7su0e7q2)

> Verify someone you know, even when you can’t trust their voice.

**Needs:** Node.js 24+ or a browser. Word derivation needs no network or account; Nostr relays and keys only for the optional nostr, beacon and sync modules. No money.

[![npm](https://img.shields.io/npm/v/canary-kit)](https://www.npmjs.com/package/canary-kit)
[![CI](https://github.com/forgesworn/canary-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/forgesworn/canary-kit/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-native-blue)](https://www.typescriptlang.org/)
[![Coverage](https://img.shields.io/badge/coverage-95%25-brightgreen)](vitest.config.ts)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/TheCryptoDonkey?logo=githubsponsors&color=ea4aaa&label=Sponsor)](https://github.com/sponsors/TheCryptoDonkey)

**[Signet Vouch — private call checks](https://vouch.mysignet.app/)**

The homepage explains Canary and includes a practice call. Choose **Open Canary** to use the [group app](app/app/) at `/app/`. Accounts and groups stay on the same browser origin. Older invitation and call links still open the app.

Use `/spoken-token/index.html` for the [two-way example and risk calculator](app/spoken-token/).

**[Interactive Demo](https://canary.trotters.cc/)** · [Protocol Spec](CANARY.md) · [Nostr Binding](NIP-CANARY.md) · [Integration Guide](INTEGRATION.md) · [Groups Protocol](GROUPS.md) · [Nostr Transport](NIP-XX.md) · [Threat Model](THREAT-MODEL.md) · [Regulatory](REGULATORY.md)

[Working integrations, compatibility checks and independent review scope](INTEGRATIONS.md)

## What a match means

Two people who have already established a shared secret can compare rotating
phrases on a call. Each role has its own phrase. Voice cloning alone does
not reveal it. A match is evidence of access to the secret or a current
phrase. Anyone with the seed can compute both sides. Live relay, replay
and a compromised device remain possible. Never authorise a payment or
an account change solely because the words match.

- For a private check with someone you know, try [Signet Vouch](https://vouch.mysignet.app/).
- For a stateless word, PIN or directional comparison, use [spoken-token](https://github.com/forgesworn/spoken-token).
- For call sessions, duress signals, group management or optional Nostr transport, use Canary Kit.

## Quick Start

```bash
npm install canary-kit
```

### Two-person call

```typescript
import { createSession, generateSeed } from 'canary-kit/session'

// Provision once, in person or over an already trusted channel.
const shared = {
  secret: generateSeed(),
  namespace: 'support',
  roles: ['caller', 'agent'] as [string, string],
  preset: 'call-v2' as const,
}
const caller = createSession({ ...shared, myRole: 'caller', myIdentity: 'alice', theirIdentity: 'bob' })
const agent = createSession({ ...shared, myRole: 'agent', myIdentity: 'bob', theirIdentity: 'alice' })
const heard = caller.myToken() // in practice, the two words the agent heard
const result = agent.verify(heard) // valid, duress or invalid
const reply = agent.myToken()
const reciprocal = caller.verify(reply)
```

Both sides must agree on the same profile. `call-v2` uses two words and
rejects ambiguous normal matches. Existing `call` sessions retain their
one-word default. Both rotate every 30 seconds and accept ±1 interval,
so a phrase can be replayed over a 90-second window. Limit attempts.

`caller.myDuressToken()` uses the caller's `myIdentity`. Set that same
label as the agent's `theirIdentity` to enable detection. Agree a human
response in advance. The library reports a result and sends no alert.

For handoffs use a unique event counter and [verifyOnce](API.md#single-use-handoffs)
with an atomic store. Plain `verify` never spends a token.

### Family / Team Verification

```typescript
import { createGroup, getCurrentWord, getCurrentDuressWord, syncCounter, verifyWord } from 'canary-kit'

// Member pubkeys must be 64-character lowercase hex strings (placeholders here)
const alicePubkey = 'a1'.repeat(32)
const bobPubkey = 'b2'.repeat(32)

const group = createGroup({
  name: 'Family',
  members: [alicePubkey, bobPubkey],
  preset: 'family',
  creator: alicePubkey,  // initial admin, must be in members; without it admins is empty
})

getCurrentWord(group)  // "falcon"
getCurrentDuressWord(group, alicePubkey)  // Alice's duress word, distinct from "falcon"

// Verify what someone says on a call. Use the same counter getCurrentWord uses:
// counter + usageOffset, after syncCounter() has refreshed it to the current window.
const synced = syncCounter(group)
const counter = synced.counter + synced.usageOffset
const spokenWord = getCurrentWord(synced)  // stand-in: in practice, the word you heard on the call
verifyWord(spokenWord, synced.seed, synced.members, counter, synced.wordCount, synced.tolerance)
// { status: 'verified' | 'duress' | 'stale' | 'failed', members?: string[] }
```

`createGroup` returns a `GroupState`. The functions that change a group return a new `GroupState` and never mutate the input, so persist the value you get back:

```typescript
interface GroupState {
  name: string
  seed: string              // 64-char hex shared secret: store and transmit it as a secret
  members: string[]         // 64-char lowercase hex pubkeys
  admins: string[]          // empty unless createGroup got a creator
  rotationInterval: number  // seconds
  wordCount: 1 | 2 | 3
  wordlist: string          // 'en-v1' unless config.wordlist says otherwise
  counter: number           // time-based counter at creation or the last syncCounter
  usageOffset: number       // burn-after-use offset added to counter (advanceCounter)
  tolerance: number         // accepted counter drift when verifying
  createdAt: number         // unix seconds
  beaconInterval: number    // seconds (default 300)
  beaconPrecision: number   // geohash precision 1-11 (default 6)
  epoch: number             // starts at 0; set by an applied sync reseed message
  consumedOps: string[]     // replay protection within the current epoch
  consumedOpsFloor?: number // timestamp floor for replay protection
}
```

Local `reseed` and `removeMemberAndReseed` replace `seed` and reset `usageOffset`; they leave `epoch` and `consumedOps` alone, because only `applySyncMessage` from `canary-kit/sync` changes `epoch` (by applying a reseed message, which also replaces `consumedOps`). `dissolveGroup` zeroes `seed`, empties `members` and `admins`, and clears `usageOffset` and the replay fields. Delete the persisted record yourself afterwards. Field-by-field notes are in [API.md](API.md).

## Choosing a preset

Session presets are `call`, `call-v2` and `handoff`. Group presets are
`family`, `field-ops`, `enterprise` and `event`. Both constructors reject
unknown presets. See [API.md](API.md) for defaults and overrides.

**Automatic rotation.** Configurable intervals — 30 seconds for phone calls, 7 days for family groups.

**Minimal dependencies.** The library imports two runtime packages: `spoken-token` (core derivation, encoding, wordlist, counter and hashing primitives, synchronous pure JavaScript) and `nsec-tree` (group signing identities for `canary-kit/sync`). Beacons and sync envelopes use AES-256-GCM through `globalThis.crypto` (Web Crypto API): all browsers, Node.js 24+, Deno, and edge runtimes. `@scure/bip32`, `@scure/bip39`, `@forgesworn/shamir-words` and `nostr-attestations` are development dependencies used to build the applications.

**Protocol-grade.** Formal specification with published test vectors and a curated 2048-word spoken-clarity wordlist.

## Compatibility

| Runtime | Version | Notes |
|---------|---------|-------|
| Node.js | 24+ | Full support (`globalThis.crypto` required) |
| Deno | 1.x+ | Full support |
| Bun | 1.x+ | Full support |
| Browsers | All modern | Chrome, Firefox, Safari, Edge |
| Cloudflare Workers | Yes | Web Crypto API available |
| React Native | Via polyfill | Needs `crypto.subtle` polyfill |

ESM-only. Eight subpath exports for tree-shaking:

```typescript
import { createSession } from 'canary-kit/session'    // just sessions
import { deriveToken } from 'canary-kit/token'         // just derivation
import { encodeAsWords } from 'canary-kit/encoding'    // just encoding
import { WORDLIST } from 'canary-kit/wordlist'          // just the wordlist
import { buildGroupStateEvent } from 'canary-kit/nostr' // just Nostr
import { encryptBeacon } from 'canary-kit/beacon'      // just beacons
import { applySyncMessage } from 'canary-kit/sync'     // just sync protocol
```

## Security

- **Minimal runtime dependencies**: the library imports only `spoken-token` (derivation primitives) and `nsec-tree` (sync identities); application dependencies are kept separate
- **Automated publishing** — GitHub Actions with OIDC trusted publishing, no stored tokens
- **Provenance signed** — npm provenance attestation enabled
- **Protocol-grade test vectors** — frozen canonical vectors in both CANARY.md and NIP-CANARY.md; any conformant implementation must produce identical results
- **Timing-safe comparison**: spoken-word comparisons use `timingSafeStringEqual` from `spoken-token`. `canary-kit` does not re-export `timingSafeEqual` or `timingSafeStringEqual`; add `spoken-token` to your own dependencies and import them from there if you need them: `import { timingSafeEqual } from 'spoken-token'`
- **Bounded tolerance** — `MAX_TOLERANCE` cap prevents pathological iteration
- **Candidate-risk estimator** — `estimateCanaryVerificationRisk()` models accepted candidates for roster size, tolerance, and token encoding

See [SECURITY.md](SECURITY.md) for vulnerability disclosure and known limitations. See [CANARY.md](CANARY.md) for the full security analysis.

## API

| Subpath export | Key functions |
|---|---|
| `canary-kit/session` | `createSession`, `generateSeed`, `deriveSeed` |
| `canary-kit/token` | `deriveToken`, `verifyToken`, `deriveDuressToken`, `deriveLivenessToken`, `estimateCanaryVerificationRisk` |
| `canary-kit/encoding` | `encodeAsWords`, `encodeAsPin`, `encodeAsHex` |
| `canary-kit` | `createGroup`, `getCurrentWord`, `getCurrentDuressWord`, `verifyWord`, `syncCounter`, `advanceCounter`, `addMember`, `removeMember`, `removeMemberAndReseed`, `reseed`, `dissolveGroup`, `getCounter`, `PRESETS` |
| `canary-kit/nostr` | `buildGroupStateEvent`, `buildSignalEvent`, `buildStoredSignalEvent`, `buildRumourEvent` |
| `canary-kit/beacon` | `encryptBeacon`, `decryptBeacon`, `buildDuressAlert` |
| `canary-kit/sync` | `applySyncMessage`, `encodeSyncMessage`, `deriveGroupKey` |
| `canary-kit/wordlist` | `WORDLIST`, `getWord`, `indexOf` |

The `canary-kit` main entry re-exports the group, token, encoding, wordlist, counter and beacon APIs. It does not re-export `canary-kit/session`, `canary-kit/nostr` or `canary-kit/sync`; import those from their subpaths.

Full API documentation with signatures, types, and presets: **[API.md](API.md)**

## Protocol

The full protocol specification is in [CANARY.md](CANARY.md). The Nostr binding is in [NIP-CANARY.md](NIP-CANARY.md). The integration guide for finance/enterprise is in [INTEGRATION.md](INTEGRATION.md).

| Event | Kind | Type |
|---|---|---|
| Group state / stored signals | `30078` | Parameterised replaceable |
| Real-time signals | `20078` | Ephemeral |
| Seed distribution / member updates | `14` → `1059` | NIP-17 gift wrap (kind 14 rumour sealed + wrapped) |

Content is encrypted with **NIP-44**. Group state events use the `ssg/` d-tag namespace. Seed distribution and member updates use **NIP-17** gift wrapping (kind 14 rumour → kind 13 seal → kind 1059 gift wrap). Events may carry a **NIP-40** `expiration` tag.

## For AI Assistants

- [llms.txt](llms.txt) — concise API summary
- [llms-full.txt](llms-full.txt) — complete reference with all type signatures

## Support

For issues and feature requests, see [GitHub Issues](https://github.com/forgesworn/canary-kit/issues).

If you find canary-kit useful, consider sending a tip:

- **Lightning:** `profusemeat89@walletofsatoshi.com`
- **Nostr zaps:** `npub1mgvlrnf5hm9yf0n5mf9nqmvarhvxkc6remu5ec3vf8r0txqkuk7su0e7q2`

## Part of the ForgeSworn Toolkit

[ForgeSworn](https://forgesworn.dev) builds open-source cryptographic identity, payments, and coordination tools for Nostr.

| Library | What it does |
|---------|-------------|
| [nsec-tree](https://github.com/forgesworn/nsec-tree) | Deterministic sub-identity derivation |
| [ring-sig](https://github.com/forgesworn/ring-sig) | SAG/LSAG ring signatures on secp256k1 |
| [range-proof](https://github.com/forgesworn/range-proof) | Pedersen commitment range proofs |
| [canary-kit](https://github.com/forgesworn/canary-kit) | Coercion-resistant spoken verification |
| [spoken-token](https://github.com/forgesworn/spoken-token) | Human-speakable verification tokens |
| [toll-booth](https://github.com/forgesworn/toll-booth) | L402 payment middleware |
| [geohash-kit](https://github.com/forgesworn/geohash-kit) | Geohash toolkit with polygon coverage |
| [nostr-attestations](https://github.com/forgesworn/nostr-attestations) | NIP-VA verifiable attestations |
| [dominion](https://github.com/forgesworn/dominion) | Epoch-based encrypted access control |
| [nostr-veil](https://github.com/forgesworn/nostr-veil) | Privacy-preserving Web of Trust |

## Licence

MIT
