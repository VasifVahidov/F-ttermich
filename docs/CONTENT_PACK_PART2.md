# Content packs — Part 2: local database installation

Part 2 moves content packs from “JSON imported directly by the app” to a real
installed-content lifecycle backed by the local storage adapter.

## What happens on first launch

1. The normal storage adapter is initialized.
2. `ContentRepository.initialize()` checks `content_packs`.
3. If `pack.alltag-grundlagen` is missing or older, the bundled JSON pack is
   validated and installed into local storage.
4. App state loads all enabled packs from local storage.

After bootstrap, bundled and future downloaded packs use the same read path.
Screens no longer need to know where a pack came from.

## Local content record

Each installed pack stores:

- manifest JSON
- payload JSON
- version and type
- installation source (`bundled`, `downloaded`, or `imported`)
- enabled state
- installation timestamp

On iOS and Android this is persisted in `fuettermich.db` through Expo SQLite.
The memory adapter implements the same API for tests and unsupported runtimes.

## New repository operations

```ts
repository.listInstalledPacks();
repository.installPack(manifest, payload, 'imported');
repository.setPackEnabled(packId, false);
repository.removePack(packId);
repository.loadEnabledContent();
```

The bundled core pack cannot be disabled or removed.

## Cross-pack recipes

Cuisine packs may reference ingredients supplied by the core pack. Pack-level
validation checks shape and identity. After all enabled packs are merged, the
repository validates that every recipe ingredient reference resolves.

Optional manifest dependencies are supported:

```json
{
  "dependencies": [
    {
      "packId": "pack.alltag-grundlagen",
      "minimumVersion": "1.0.0"
    }
  ]
}
```

## Database migration

Storage schema version is now `2`. The new `content_packs` table is created with
`CREATE TABLE IF NOT EXISTS`, so existing pantry, settings, history, saved
recipes, and taste data remain intact.

The old snapshot importer bug that inserted saved recipe IDs as pack IDs is also
fixed.

## Deliberately not included yet

Part 2 does not make network requests. It does not download ZIP files, assets,
or registry data. Part 3 can now build the online `PackRegistryClient` and
`PackManager` directly on this installed-content foundation.
