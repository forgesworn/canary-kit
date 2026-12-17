## 2.15.0 (2026-12-17)

### Features

- use the offline ForgeSworn camera reader



## 2.14.3 (2026-12-16)

### Bug Fixes

- move @hono/node-server to 2.1.13 in /push-server (#141) (deps)
- bump hono to 4.13.18 in /push-server (#118) (deps)



## 2.14.2 (2026-12-13)

### Bug Fixes

- require threshold metadata when restoring word shares



## 2.14.1 (2026-12-13)

### Bug Fixes

- refuse ambiguous handoffs and exercise durable verification examples (#131)



## 2.14.0 (2026-12-13)

### Features

- add two-word call checks, duress generation and one-use handoffs (#128)



## 2.13.0 (2026-11-14)

### Features

- own QR encoder from @forgesworn/qr



## 2.12.2 (2026-10-23)

### Bug Fixes

- support the branded Signet Vouch address



## 2.12.1 (2026-10-23)

### Bug Fixes

- recover Bluetooth stalls and verify compressed video QR



## 2.12.0 (2026-10-23)

### Features

- simplify call checks and add encrypted moving QR transfers
- add offline native Vouch prototype and device unlock
- add fully offline optical Connect with resumable commitments
- simplify in-person checks and bind holder-approved vouch names
- make Signet Vouch a people-first private trust experience
- copy saved people securely between local devices
- make mobile checks installable and pairing resumable
- add private group vouches without accounts or relays
- add mobile pairing and an encrypted local vault
- add a simple offline pair verification tool

### Bug Fixes

- clarify encrypted device copy wording and retain live checks
- separate mobile setup links and record deployment checks
- separate pair setup from word refresh and let either phone resume



## [2.7.2](https://github.com/forgesworn/canary-kit/compare/v2.7.1...v2.7.2) (2026-04-12)


### Bug Fixes

* resolve development dependency vulnerabilities ([2885f96](https://github.com/forgesworn/canary-kit/commit/2885f9647c861fa8cd180a188cc70a5033ef50de))

## [2.7.1](https://github.com/forgesworn/canary-kit/compare/v2.7.0...v2.7.1) (2026-04-07)


### Bug Fixes

* update SECURITY.md supported versions (1.x → 2.x) ([8482096](https://github.com/forgesworn/canary-kit/commit/8482096dd43ffc7e2dee81730fd25ed823b8122b))

# [2.7.0](https://github.com/forgesworn/canary-kit/compare/v2.6.2...v2.7.0) (2026-03-27)

## 2.11.2 (2026-10-16)

### Bug Fixes

- close the re-audit's high-severity doc gaps (#95) (docs)



## 2.11.1 (2026-10-16)

### Bug Fixes

- correct the published docs against the source (#94) (docs)



## 2.11.0 (2026-07-07)

### Features

- expose canary verification risk controls



## 2.10.0 (2026-06-19)

### Features

- use signet nostrconnect status events



## 2.9.0 (2026-06-19)

### Features

- add nostrconnect relay diagnostics



## 2.8.7 (2026-06-17)

### Bug Fixes

- use relay-compatible signet login



## 2.8.6 (2026-06-17)

### Bug Fixes

- use public relay for nostrconnect pairing



## 2.8.5 (2026-06-17)

### Bug Fixes

- show nostrconnect in canary sign-in



## 2.8.4 (2026-06-16)

### Bug Fixes

- use signet login 0.10.3



## 2.8.3 (2026-06-16)

### Bug Fixes

- improve invite Signet login flow



## 2.8.2 (2026-06-16)

### Bug Fixes

- expose new signet login methods



## 2.8.1 (2026-06-16)

### Bug Fixes

- update signet-login to 0.10.2



## 2.8.0 (2026-06-16)

### Features

- add relay policy controls



## 2.7.6 (2026-06-16)

### Bug Fixes

- update signet login to 0.10.0



## 2.7.5 (2026-06-16)

### Bug Fixes

- use signet login for external signers



## 2.7.4 (2026-06-16)

### Bug Fixes

- support extension-backed invites



## 2.7.3 (2026-04-12)

### Bug Fixes

- bump hono and @hono/node-server in push-server (security) (deps)




### Features

* add GitHub repo link to demo site header ([5624301](https://github.com/forgesworn/canary-kit/commit/5624301b2c59d7b3a5f6e455a362a00e8639e4ed))

## [2.6.2](https://github.com/forgesworn/canary-kit/compare/v2.6.1...v2.6.2) (2026-03-20)


### Bug Fixes

* correct copyright to TheCryptoDonkey ([61f2ad7](https://github.com/forgesworn/canary-kit/commit/61f2ad7646a787de3d64068a0599f1393f8cad9c))

## [2.6.1](https://github.com/forgesworn/canary-kit/compare/v2.6.0...v2.6.1) (2026-03-19)


### Bug Fixes

* increase e2e dismissNsecBackup timeouts and use toBeHidden assertion ([75e08b9](https://github.com/forgesworn/canary-kit/commit/75e08b96c404f47fd6079ce21de8af8c156a6ce3))

# [2.6.0](https://github.com/forgesworn/canary-kit/compare/v2.5.5...v2.6.0) (2026-03-19)


### Features

* add account node type, recovery root modal, and developer derivation tool ([52903dd](https://github.com/forgesworn/canary-kit/commit/52903dde27e7fa0a6b59124dde16bf3f83cd44ae))

## [2.5.5](https://github.com/forgesworn/canary-kit/compare/v2.5.4...v2.5.5) (2026-03-19)


### Bug Fixes

* bump dependencies to resolve security audit vulnerabilities ([a526fb6](https://github.com/forgesworn/canary-kit/commit/a526fb694da92d2754ba8c686f33e8d50bdf10e4))

## [2.5.4](https://github.com/forgesworn/canary-kit/compare/v2.5.3...v2.5.4) (2026-03-19)


### Bug Fixes

* apply cached kind 0 profile to identity on nsec login ([4d679d3](https://github.com/forgesworn/canary-kit/commit/4d679d3245c956af475a05fc96516db06be11f8b))

## [2.5.3](https://github.com/forgesworn/canary-kit/compare/v2.5.2...v2.5.3) (2026-03-19)


### Bug Fixes

* handle missing personaId during v2 vault migration and sync ([19fa62c](https://github.com/forgesworn/canary-kit/commit/19fa62cab00fa1f6b68082408c6f81fa94c5726a))

## [2.5.2](https://github.com/forgesworn/canary-kit/compare/v2.5.1...v2.5.2) (2026-03-19)


### Bug Fixes

* migrate v2 vaults to v3 instead of rejecting — preserves groups, personas, display names ([c1fc318](https://github.com/forgesworn/canary-kit/commit/c1fc3184f7b89e5cd80cfc2ceaefcd60f3787427))

## [2.5.1](https://github.com/forgesworn/canary-kit/compare/v2.5.0...v2.5.1) (2026-03-19)


### Bug Fixes

* wire persona actions by id, prove ownership against master root ([b46560e](https://github.com/forgesworn/canary-kit/commit/b46560e423a3d0c6e9368a9d47193786df83b877))

# [2.5.0](https://github.com/forgesworn/canary-kit/compare/v2.4.0...v2.5.0) (2026-03-19)


### Features

* tree-driven detail panel replaces card list in identities view ([7c5f4eb](https://github.com/forgesworn/canary-kit/commit/7c5f4eb3c7443783ea4b15bb8a7ba79b74c33279))
* tree-driven detail panel replaces card list in identities view ([446fe74](https://github.com/forgesworn/canary-kit/commit/446fe74ce0b6009bb2749c8fbe94ca94b6f16e3e))

# [2.4.0](https://github.com/forgesworn/canary-kit/compare/v2.3.0...v2.4.0) (2026-03-18)


### Features

* add persona tree utilities — walkTree, findById, generatePersonaId ([126580f](https://github.com/forgesworn/canary-kit/commit/126580f95c9fd5c9fa004ae1ee9c9ee4d142a512))
* hierarchical persona model with id-based keying and vault v3 ([8004abf](https://github.com/forgesworn/canary-kit/commit/8004abf0a9c8eebf06cea46b62805bb2a1fc47ec))
* persona card breadcrumbs and group assignment by id ([aeae5cf](https://github.com/forgesworn/canary-kit/commit/aeae5cff2f6cab295a34990e0f0c38b477090519))
* vertical indented identity tree with inline child creation ([7116a8d](https://github.com/forgesworn/canary-kit/commit/7116a8d66a553c0cfcaa51dbfc388c5a2b328bea))

# [2.3.0](https://github.com/forgesworn/canary-kit/compare/v2.2.2...v2.3.0) (2026-03-18)


### Features

* add group-to-persona assignment controls in identity view ([61e6ace](https://github.com/forgesworn/canary-kit/commit/61e6ace629b03932e93025b03111994f24da4837))

## [2.2.2](https://github.com/forgesworn/canary-kit/compare/v2.2.1...v2.2.2) (2026-03-18)


### Bug Fixes

* wire identity view actions — Shamir, verify proof, export nsec, archive, rotate ([0350e97](https://github.com/forgesworn/canary-kit/commit/0350e972694e22bda039452d1d17a5cf60bcf4d9))

## [2.2.1](https://github.com/forgesworn/canary-kit/compare/v2.2.0...v2.2.1) (2026-03-18)


### Bug Fixes

* show full bech32 npub in expanded persona card, remove truncated hex ([54564fd](https://github.com/forgesworn/canary-kit/commit/54564fd5ccd750542f0ac1038c328e1c1f9dbfbb))

# [2.2.0](https://github.com/forgesworn/canary-kit/compare/v2.1.0...v2.2.0) (2026-03-18)


### Bug Fixes

* redesign identities view — empty slate by default, proper styling, no auto-populated defaults ([d43cf68](https://github.com/forgesworn/canary-kit/commit/d43cf6823e7ac20b787c39ac10f99c08b0f297f3))
* show degraded identity view for NIP-07 users with explanation of why personas require local key ([9f2eb6d](https://github.com/forgesworn/canary-kit/commit/9f2eb6dee0e8b4f339f4b940303303a2598ef86d))


### Features

* add persona card CSS + mobile responsive styles (bottom-sheet menu on small screens) ([d9f6b18](https://github.com/forgesworn/canary-kit/commit/d9f6b1890a46302eafd03f33e305502978d81604))

# [2.1.0](https://github.com/forgesworn/canary-kit/compare/v2.0.0...v2.1.0) (2026-03-18)


### Features

* add animated identity tree with CSS connecting lines ([1d718ca](https://github.com/forgesworn/canary-kit/commit/1d718caee64c2c509b244926e533b8ffa2891138))
* add Identities view tab with routing and container ([85f81d8](https://github.com/forgesworn/canary-kit/commit/85f81d8f6bc74459660f432525187d94ac41ca08))
* add linkage proof generation and verification ([401a5f6](https://github.com/forgesworn/canary-kit/commit/401a5f65c4d35f5ba4d2fc3c881e275e061d5763))
* add nsec export modal with reveal, copy, QR, relay info ([b7e7508](https://github.com/forgesworn/canary-kit/commit/b7e7508d6fb5f98c1c32f07af5797290d6b696e1))
* add persona card component with expand/collapse, profile editing, actions ([a96f59b](https://github.com/forgesworn/canary-kit/commit/a96f59b6cee2addeecb5c47f750b5692cf110c93))
* add Shamir share recovery to login screen ([717368d](https://github.com/forgesworn/canary-kit/commit/717368d85d7a8b12df9fa0adf820d348c2d8d4d5))
* add Shamir split modal for master mnemonic backup ([99babbe](https://github.com/forgesworn/canary-kit/commit/99babbe21b2986cd2036bffa9cde4a7036c8524f))
* build identities view with master card, persona cards, tree, archive section ([9fcbb4b](https://github.com/forgesworn/canary-kit/commit/9fcbb4b5dcc040b0b489f628b5ad000eb883aaa9))
* respect archived flag in persona picker, sidebar, and duress fan-out ([8208a62](https://github.com/forgesworn/canary-kit/commit/8208a62611ec71fd325f08b750f9763968c5db81))
* use per-persona relay lists with global fallback in profile operations ([b93ac4e](https://github.com/forgesworn/canary-kit/commit/b93ac4e11f02c99de6c950b0ccd869a4e459d079))

# [2.0.0](https://github.com/forgesworn/canary-kit/compare/v1.4.0...v2.0.0) (2026-03-18)


### Bug Fixes

* prevent vault merge from resurrecting deleted groups (tombstone pattern) ([baeb5c8](https://github.com/forgesworn/canary-kit/commit/baeb5c860ae5293a1a4cb0f1b49c48385499d808))
* remove mnemonicToKeypair references from storage.ts and main.ts (use nsec-tree restoreFromMnemonic) ([e54dfd4](https://github.com/forgesworn/canary-kit/commit/e54dfd41a6737d62d0c2206871ee342426abcdfe))
* update mnemonic and storage tests for nsec-tree API (replaces mnemonicToKeypair) ([0fcbe1a](https://github.com/forgesworn/canary-kit/commit/0fcbe1a68b1d579f4c713ad1f3e265ceeb868929))
* wire persona-aware GroupSigner construction in sync.ts ([e44aab8](https://github.com/forgesworn/canary-kit/commit/e44aab83717ed940eb05540027e4f1dd853b66f0))


### Code Refactoring

* replace NIP-06 mnemonic derivation with nsec-tree restoreFromMnemonic ([db5a09f](https://github.com/forgesworn/canary-kit/commit/db5a09fb3fbd432096bd35730b061b97451a76c2))


### Features

* add AppPersona type, extend AppState and AppGroup for persona support ([cbcd736](https://github.com/forgesworn/canary-kit/commit/cbcd73622d663fa190aea85b9f632ec4e376989b))
* add duress fan-out with persona/master scope targeting ([5a23e0c](https://github.com/forgesworn/canary-kit/commit/5a23e0ce6b6e8cde985751efc2e5084f6788e8ee))
* add duress propagation scope (group/persona/master) to DuressAlert ([bcd1a89](https://github.com/forgesworn/canary-kit/commit/bcd1a899b4e3a0019e8519b52dae2a91c37ccaa2))
* add nsec-tree dependency ([7bc8637](https://github.com/forgesworn/canary-kit/commit/7bc8637a34a8d43fb6123bd4f730ea26a6048736))
* add persona badges and filtering to sidebar group list ([20da62d](https://github.com/forgesworn/canary-kit/commit/20da62db5af0c4f70b8cece440418612152a38ca))
* add persona kind 0 profile publish and fetch ([49087a1](https://github.com/forgesworn/canary-kit/commit/49087a1bb7de823465967bb7b739e7c28188824b))
* add persona module — TreeRoot lifecycle, derivation, group identity ([8be93e7](https://github.com/forgesworn/canary-kit/commit/8be93e7c3f02a659bbff94785f367d77ac018b3c))
* add persona picker dropdown component ([845b95b](https://github.com/forgesworn/canary-kit/commit/845b95b93e14cbfcada171274d218dc347b394d3))
* assign personaName when creating groups ([a943865](https://github.com/forgesworn/canary-kit/commit/a9438658edc937b184bac25b8f29246f43fa3ddd))
* integrate persona picker into header with active persona display ([18263b5](https://github.com/forgesworn/canary-kit/commit/18263b561a6131ee7349b63590ea99a34ee97f4e))
* persona section in settings, persona selector in group creation, invite, and duress flows ([79db87c](https://github.com/forgesworn/canary-kit/commit/79db87c2ff5fc58b8e27fdefd559dfcb63bc6be1))
* replace deriveGroupSigningKey with nsec-tree-based deriveGroupIdentity ([944b74b](https://github.com/forgesworn/canary-kit/commit/944b74be8bcb25c87f8f1308e0cbf533dd61e106))
* vault version 2 with personaName per group and personas array ([439a518](https://github.com/forgesworn/canary-kit/commit/439a518928618a6f900d4e083ecca46e0f68167b))
* wire persona init/destroy into boot sequence and auto-lock ([fc04b59](https://github.com/forgesworn/canary-kit/commit/fc04b59c9861862cb0fb76adaac4e2861b22ba7b))


### BREAKING CHANGES

* mnemonicToKeypair removed. Uses nsec-tree path m/44'/1237'/727'/0'/0' instead of NIP-06.
* deriveGroupSigningKey(seedHex, personalPrivkeyHex) has been
removed. Use deriveGroupIdentity(persona, groupId, epoch) instead, which
delegates to nsec-tree's two-level derivation (persona → group). The sync.ts
barrel now exports deriveGroupIdentity and re-exports Persona/Identity types.

# [1.4.0](https://github.com/forgesworn/canary-kit/compare/v1.3.0...v1.4.0) (2026-03-18)


### Features

* live vault subscription for instant cross-device sync ([cccade9](https://github.com/forgesworn/canary-kit/commit/cccade99782957234440f9681ed6011c635d48e5))

# [1.3.0](https://github.com/forgesworn/canary-kit/compare/v1.2.0...v1.3.0) (2026-03-18)


### Features

* vault sync for NIP-07 (browser extension) users ([ff35bfa](https://github.com/forgesworn/canary-kit/commit/ff35bfa1c5defc77c74ace65f6140388c3fab233))

# [1.2.0](https://github.com/forgesworn/canary-kit/compare/v1.1.0...v1.2.0) (2026-03-18)


### Bug Fixes

* show pubkey in sync toast to diagnose identity mismatch ([223f7ef](https://github.com/forgesworn/canary-kit/commit/223f7ef7a2bd675eab08947eba29eb0ab6ae3837))


### Features

* move Sync Groups to footer for mobile visibility ([26435f3](https://github.com/forgesworn/canary-kit/commit/26435f37bcfa601e89e19cd1bc7312df777e9d6e))

# [1.1.0](https://github.com/forgesworn/canary-kit/compare/v1.0.5...v1.1.0) (2026-03-18)


### Features

* add manual "Sync Groups" button to sidebar ([c1201bf](https://github.com/forgesworn/canary-kit/commit/c1201bf26a13db60e66b51772faf8b3ffc064f61))

## [1.0.5](https://github.com/forgesworn/canary-kit/compare/v1.0.4...v1.0.5) (2026-03-18)


### Bug Fixes

* vault sync reliability and push diagnostics ([01ea70d](https://github.com/forgesworn/canary-kit/commit/01ea70dfc103e7bde093e5b09032a46d59a45bd4))

## [1.0.4](https://github.com/forgesworn/canary-kit/compare/v1.0.3...v1.0.4) (2026-03-18)


### Bug Fixes

* iOS/Safari push notification support ([8f44ef4](https://github.com/forgesworn/canary-kit/commit/8f44ef47073f90d0616ae76afefde3d6a4ef8c86))

## [1.0.3](https://github.com/forgesworn/canary-kit/compare/v1.0.2...v1.0.3) (2026-03-18)


### Bug Fixes

* footer version, notification prompt, vault sync reliability ([24e38d0](https://github.com/forgesworn/canary-kit/commit/24e38d01a8e4de07de876f2cc23553fd617fa9e0))

## [1.0.2](https://github.com/forgesworn/canary-kit/compare/v1.0.1...v1.0.2) (2026-03-18)


### Bug Fixes

* version display, mobile UX, vault sync, and push server ([cd81a3c](https://github.com/forgesworn/canary-kit/commit/cd81a3ca5187da3583a95e29e7d9913416569a4a))

## [1.0.1](https://github.com/forgesworn/canary-kit/compare/v1.0.0...v1.0.1) (2026-03-18)


### Bug Fixes

* add CI retries for flaky Chromium headless crashes ([5656c9b](https://github.com/forgesworn/canary-kit/commit/5656c9bbb19dfedf487716d9acd963cd26bf994a))

# [1.0.0](https://github.com/forgesworn/canary-kit/compare/v0.11.0...v1.0.0) (2026-03-18)


* feat!: update to spoken-token v2, refactor session for domain separation ([a0c9d86](https://github.com/forgesworn/canary-kit/commit/a0c9d86bde9a15ca8f44c75388eaa4fc38e2b731))


### Bug Fixes

* remove unnecessary type assertions flagged by eslint ([9e68117](https://github.com/forgesworn/canary-kit/commit/9e68117a3aa0afedf4e027dbf88d94ee20b80a48))
* restore necessary type assertions for array spreads from any ([19ce954](https://github.com/forgesworn/canary-kit/commit/19ce954c3ffba411396a3b54d5c183e93cc60474))
* security hardening — input validation, field stripping, key zeroing ([c10f60c](https://github.com/forgesworn/canary-kit/commit/c10f60c6a3c8be1d9df61bf21a613d0f37d3638d))
* strip extra fields and validate geohash in decrypt functions ([7ceb00b](https://github.com/forgesworn/canary-kit/commit/7ceb00b9020a454c78adf9add4091ccbfa5d4b18))
* use colon-separated context in call simulation duress derivation ([86791c7](https://github.com/forgesworn/canary-kit/commit/86791c7825227eb1c58534ab43cd11c1d9afa966))


### BREAKING CHANGES

* Session tokens and duress tokens change due to
spoken-token v2's PIN bias fix and directional pair domain separation.

- Bump spoken-token to ^2.0.0
- Refactor session.ts: use deriveDirectionalPair for myToken/theirToken
  instead of constructing null-byte contexts manually (spoken-token v2
  blocks null bytes in the public deriveToken API)
- Inline session duress detection using colon-separated context format
  (pair:namespace:role:duress) for collision avoidance
- Update conformance vectors: U-04 PIN 2818→1429, U-07 PIN 0973→9160,
  U-14 empty context now expects error, U-16 PIN 0453→6004
- Update session tests to use deriveDirectionalPair and new duress context

# [0.11.0](https://github.com/TheCryptoDonkey/canary-kit/compare/v0.10.0...v0.11.0) (2026-03-17)


### Bug Fixes

* add missing tolerance field to sync test GroupState objects ([4d3f6e0](https://github.com/TheCryptoDonkey/canary-kit/commit/4d3f6e008547f4b22507bbbd9fb6320f0baade92))
* security hardening — event verification, size limits, key zeroing, future timestamp bounds ([ab48a3d](https://github.com/TheCryptoDonkey/canary-kit/commit/ab48a3de6a67625c5970950802c71325e0a76869))


### Features

* rewrite Nostr event builders for NIP-XX (30078, 20078, kind 14) ([91f364a](https://github.com/TheCryptoDonkey/canary-kit/commit/91f364a1d0081bb3f0ab57e32153118e14258e3c))

# [0.10.0](https://github.com/TheCryptoDonkey/canary-kit/compare/v0.9.0...v0.10.0) (2026-03-17)


### Bug Fixes

* increase timeout for tolerance=3 duress regression test ([a822978](https://github.com/TheCryptoDonkey/canary-kit/commit/a8229784a11bb593702f5b5327b0d9fbab529d2c))
* update demo URL from GitHub Pages to canary.trotters.cc ([aad3e8d](https://github.com/TheCryptoDonkey/canary-kit/commit/aad3e8dfccc36f1ffc05443e472dd44f1672d996))


### Features

* extract generic primitives to spoken-token dependency ([63ca72d](https://github.com/TheCryptoDonkey/canary-kit/commit/63ca72d01192fd564f31d1ef9191b54e895b0809))
* extract generic primitives to spoken-token dependency ([91ab2d8](https://github.com/TheCryptoDonkey/canary-kit/commit/91ab2d85d253c1d3a74c569f3db246535cf28619))
