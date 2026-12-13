# Choosing and checking a spoken verification flow

Start with [Spoken Token](https://github.com/forgesworn/spoken-token) for
derivation, encoding and checking a specific speaker. Use Canary Kit for
two-person sessions, local distress signals, group state or encrypted
transport. The human decision and response plan belong to the application.

## Try it

- [Signet Vouch](https://vouch.mysignet.app/) demonstrates what two people
  can do after trusted setup. Use dummy contacts. Compare four fixed setup
  words, save separately, then reopen and take turns speaking two words.
  Test a mismatch and a pre-agreed dummy signal privately. Vouch sends no
  automatic alert. Keep existing saved relationships on their original profile.
- For a new application run the [call](https://github.com/forgesworn/canary-kit/blob/main/examples/01-phone-verification.ts)
  and [collection](https://github.com/forgesworn/canary-kit/blob/main/examples/06-one-use-handoff.ts)
  examples. Both people must agree the same profile, seed and namespace.
  For a ride, use rider and driver roles. For a delivery, use collector and
  courier. Bind the seed to a fresh task. Give pickup and completion distinct,
  never reused stage counters. Store each role's successful check once.
  Never treat a spoken match alone as release of funds or goods.
- On the interactive demo site open `/spoken-token/index.html`. Model the actual
  word count, number of identities, group fallback and clock tolerance.
  The calculator uses a public example key. No caller credentials are needed.
- For a different implementation use the [shared vectors](https://github.com/forgesworn/spoken-token/tree/main/conformance)
  before testing with people. Keep en-v1 frozen. Review the
  [listening screen and blinded worksheet](https://github.com/forgesworn/spoken-token/tree/main/listening)
  before proposing another list.

## Existing integrations

These focused tests ran on 13 December 2026 using clean archives of the
listed revisions. Run the named Vitest files in each project with its locked
dependencies to reproduce the baseline. We also substituted Spoken Token
2.3.0 and, for the Canary consumers, a local build of the Canary Kit 2.14.0
tag at the top level. Nested pins were left in place. The same tests passed
in both configurations. This checks source compatibility. It does not change
the products' lockfiles or establish which build a user has installed.

| Project and revision | Behaviour to preserve | Focused test names | Passed |
| --- | --- | --- | ---: |
| [KithMoot](https://github.com/forgesworn/kithmoot/tree/74636910e80d1b4276488a2dd29c9d02121b5aa1) | Three words per role, tied to both keys and the room epoch. Check prior key history when a familiar name returns. | verification, channel-checks, contact-store | 68 |
| [Signet Contacts](https://github.com/forgesworn/signet-contacts/tree/9e68643a805ff01a877802bc7944c1104dad740b) | Persist invitation and channel-check transitions. Bind both sides to the same authenticated transcript. | wire/invite, wire/channel-check, wire/contact-exchange-state | 20 |
| [My Signet](https://github.com/forgesworn/signet-app/tree/5d2e70c445e66be7d00699f3df6d085ef9dd2e3a) | Keep confirmed key history and leave changed keys unconfirmed. Preserve the device comparison words. | ContactChecks, ContactDetail.confirm, heartwood-one-hold | 150 |
| [Sapwood](https://github.com/forgesworn/sapwood/tree/861c9730c555f2e0afdaa792ae1f40f10551e4f3) | Match the phone enrolment request against the intended device. Public-key comparison words convey no secret. | enrol-invite, phone-unlock | 84 |
| [Bray](https://github.com/forgesworn/bray/tree/f7e4a8bca08448050baa431944b5895cf2929e74) | Keep spoken and group verification local. The legacy sessions at this revision require the same local identity. Never share a signing key. | spoken, spoken-deep-handlers, canary-handlers | 72 |
| [Flock Kit](https://github.com/forgesworn/flock-kit/tree/d2c3bde87d47c513fe9dd6a121413f9979ed9d5d) | Preserve the existing one-word pick-up profile. Any circle member can compute it. Use an independent decision before a handover. | spokenverify, signals, allclear | 34 |
| [Covey Kit](https://github.com/forgesworn/covey-kit/tree/910e944ced6ca28b3560757d5c903335832f2664) | Keep invitation word codes, encrypted references and deletions separate from rotating call phrases. | wordcode | 14 |

## Vouch acceptance

Both public origins matched all six files in their version 14 receipts on
13 December 2026. Chromium 158 checked the live call journey, normal and
distress inputs, mismatch, saved contact reopening and offline unlock.
A two-origin test exercised pairing and encrypted copies in both directions.
All six VP8 and H.264 transfers recovered a withheld QR part. It used local
WebRTC, simulated cameras and a credential fixture.

The stored Android and iPhone candidates matched their [recorded hashes](https://github.com/forgesworn/canary-kit/blob/main/native/evidence/transport-artifacts.json).
Older NFC results do not establish Bluetooth behaviour on this revision.
Use the [two-person phone tasks](https://github.com/forgesworn/canary-kit/blob/main/local/PHONE-ACCEPTANCE.md)
and [transport checks](https://github.com/forgesworn/canary-kit/blob/main/native/TRANSPORT-ACCEPTANCE.md)
on iPhone and GrapheneOS without Google Play. Record the OS, build digest,
timing, point of failure and unaided outcomes. Exclude identities, credentials,
recordings and live phrases. Physical acceptance is pending.

## Independent review

**Pending.** The historic [automated report](https://github.com/forgesworn/canary-kit/blob/main/AUDIT.md)
is internal evidence. Before institutional use, commission an independent
cryptographic and implementation review. No external review has been arranged.

1. Freeze the candidate revision, npm tarball digests and native packages.
   Include Spoken Token [v2.3.0](https://github.com/forgesworn/spoken-token/releases/tag/v2.3.0),
   the exact Canary patch under review and each consuming profile. Verify
   native checksums and record compiler, runtime and app versions.
2. Run the independent Python vectors, TypeScript tests, Rust, Kotlin and
   Swift suites. In Canary run `npm ci`, `npm run build`, `npm test`,
   `node tools/protocol-examples.mjs` and `node tools/test-examples.mjs`.
   Include negative outcomes, cross-role ambiguity, counter boundaries,
   input normalisation and unchanged legacy outputs.
3. Review provisioning and recovery, label separation, truncation and bias,
   drift windows, duress collisions and observability, logging, retry limits,
   and durable consumption under a restart or concurrent requests. Examine
   group removal, key rotation, sync authority, authenticated encryption and
   metadata exposure separately. Check native key custody and browser storage.
4. Request a written report identifying exact versions, exclusions, severity,
   reproducible evidence, residual risk and a revision-specific retest. Use
   each project's private security reporting route. Keep disclosure and any
   institutional deployment decision with the owner.
