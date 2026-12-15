# Examples

Runnable examples demonstrating canary-kit's core features.

All examples are standalone ESM scripts. Run with Node.js 24+:

```bash
npm run build          # compile the library first
node examples/01-phone-verification.ts
node tools/test-examples.mjs
```

| Example | Demonstrates |
|---------|-------------|
| [01-phone-verification.ts](01-phone-verification.ts) | Two-word call, mismatch and private duress checks |
| [02-family-group.ts](02-family-group.ts) | Family safe word with weekly rotation and duress detection |
| [03-duress-detection.ts](03-duress-detection.ts) | Local group duress detection, without sending alerts |
| [04-beacon-encryption.ts](04-beacon-encryption.ts) | Encrypted location beacons for group members |
| [05-nostr-events.ts](05-nostr-events.ts) | Building Nostr events for the CANARY protocol |
| [06-one-use-handoff.ts](06-one-use-handoff.ts) | Atomic SQLite consumption after reopening storage, in both directions |

Only use dummy secrets here. The handoff example defines a new profile.
TROTT has its own task seed and contexts, which must remain unchanged for
deployed peers. See the [integration notes](../INTEGRATIONS.md).
