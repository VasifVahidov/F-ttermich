# Security

## Reporting

If you find a security issue — anything that could compromise the "everything stays on your device" promise, bypass a checksum, expose personal data via a side channel, or exploit the pack loader — please:

1. Open a GitHub issue tagged `security` **or**, if the vulnerability is exploitable and not yet patched, email the maintainers privately (contact in `README.md`).
2. Please give us a reasonable window (~14 days) before public disclosure so a fix can ship.

## Scope

In scope:

- Any code path in this repository.
- The pack format and loader (checksum bypass, dependency confusion, path traversal in `contents.json`, denial of service via crafted manifests).
- The storage layer (SQL injection — we use parameterised queries throughout — snapshot import bypass, schema-version confusion).
- The parser (crashes on adversarial input, ReDoS in the constraint regexes).
- Native permission requests (the base app requests none; a request would be a bug).

Out of scope:

- Physical device compromise. If someone has your unlocked device, they have your pantry.
- Bugs in Expo, React Native, or expo-sqlite (please report those upstream).
- Denial of service via extremely large recipe packs (we cap at ~5MB; larger packs simply refuse to install).

## Threat model

- **User data must never leave the device.** Any network request from the base app is a bug of the highest priority.
- **Pack installs must be atomic.** A failed download must leave the previously installed pack in place.
- **Checksums must be enforced.** A pack whose SHA-256 differs from the manifest never installs, and no partial state is left behind.
- **Imported snapshots are untrusted.** Import validates the schema version before doing anything else, and imports run inside a single transaction so a malformed snapshot cannot half-write.

## What we deliberately do not do

- **No app-level password / PIN.** A separate password on a local-only app protects nothing beyond the OS-level lock and adds a false sense of security.
- **No remote wipe.** There is nothing remote to wipe.
- **No cryptographic signing on packs for v1** — checksums verify integrity, not authenticity. Pack signing is in `docs/ROADMAP.md` for when a hosted download registry exists.

## Cryptography currently in use

- SHA-256 for pack integrity (v1: not yet wired to a hosted registry; the base pack is `bundled` and skips the check).
- Nothing else. No user data is encrypted separately from OS full-device encryption.
