# Content packs — Part 3: registry and verified download

Part 3 connects the persistent content repository from Part 2 to an actual
catalog/download pipeline. It remains compatible with Expo Go.

## What is implemented

- `PackRegistryClient` loads a JSON registry from
  `EXPO_PUBLIC_PACK_REGISTRY_URL`.
- If no URL is configured, or the online catalog is unreachable, the app uses
  a bundled development registry so the complete flow can be tested now.
- Registry entries may use absolute or registry-relative HTTPS URLs.
- `PackManager` downloads the manifest and contents separately.
- The manifest and contents are schema-validated.
- Minimum app version and declared pack dependencies are checked.
- Contents are canonicalized and checked against the manifest SHA-256 value.
- The full merged catalog is validated before persistent state is changed.
- SQLite installs the pack in one transaction.
- The Downloads screen now uses the registry and real installed-pack state.
- Removing a downloaded pack removes its recipes and ingredient extensions
  after `AppState.reloadContent()`.

## Development pack

The bundled development catalog contains one installable pack:

```
pack.turkish-alltag 1.0.1
  5 recipes
  4 new ingredients
```

It is not automatically active. Press **Installieren** on the Downloads screen.
The app uses the same validation and installation code that remote packs use;
only the transport URL is `embedded://...` so testing does not require a hosted
server yet.

After installation, the Turkish recipes and ingredients are loaded from the
local content database. Restarting the native Expo Go app continues to work
offline because native builds use SQLite.

## Connecting a real online catalog

Create a hosted registry JSON with the same shape as:

```
src/content/registry/developmentRegistry.json
```

Then start Expo with:

```bash
EXPO_PUBLIC_PACK_REGISTRY_URL=https://example.com/fuettermich/registry.json npm run start
```

A registry entry can use relative file URLs:

```json
{
  "manifestUrl": "./packs/turkish/1.0.1/manifest.json",
  "contentsUrl": "./packs/turkish/1.0.1/contents.json"
}
```

They are resolved relative to the registry URL. Production downloads require
HTTPS. Plain HTTP is accepted only for `localhost` and `127.0.0.1` development.

## Checksum definition

The SHA-256 checksum is calculated over canonical JSON:

- object keys sorted recursively
- arrays retain order
- insignificant whitespace removed

That means CDN formatting does not change the checksum. Run:

```bash
npm run verify:packs
```

The verifier checks bundled and development packs, cross-pack references,
dependencies and SHA-256 values.

## Intentionally deferred

Part 3 stores JSON content in SQLite. Large pack assets such as recipe images,
illustration bundles and future model files are not downloaded to the document
directory yet. Asset staging, progress by bytes, rollback directories and
registry caching belong to the next major part.
