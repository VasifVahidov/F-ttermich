import appConfig from '../../../app.json';
import { canonicalJson } from '@/content/registry/canonicalJson';
import { sha256Hex } from '@/content/registry/hash';
import { DefaultPackTransport, type PackTransport } from '@/content/registry/PackTransport';
import type { PackRegistryEntry } from '@/content/registry/types';
import { getContentRepository, type ContentRepository } from '@/content/ContentRepository';
import { validateManifest, validatePayload } from '@/content/validatePack';
import type { InstalledContentPack } from '@/content/types';
import { getStorage, type StorageAdapter } from '@/storage';

export type PackInstallPhase = 'manifest' | 'contents' | 'checksum' | 'installing' | 'done';

export interface InstallPackOptions {
  onPhase?: (phase: PackInstallPhase) => void;
}

type HashFunction = (text: string) => Promise<string>;

export class PackManager {
  constructor(
    private readonly storage: StorageAdapter,
    private readonly repository: ContentRepository,
    private readonly transport: PackTransport = new DefaultPackTransport(),
    private readonly hash: HashFunction = sha256Hex,
    private readonly appVersion = appConfig.expo.version ?? '0.1.0',
  ) {}

  async listInstalled(): Promise<InstalledContentPack[]> {
    return this.repository.listInstalledPacks();
  }

  async install(entry: PackRegistryEntry, options: InstallPackOptions = {}): Promise<void> {
    if (entry.status !== 'available') throw new Error('Dieses Paket ist noch nicht verfügbar.');
    if (compareSemver(this.appVersion, entry.minimumAppVersion) < 0) {
      throw new Error(`App-Version ${entry.minimumAppVersion} oder neuer erforderlich.`);
    }

    options.onPhase?.('manifest');
    const manifestText = await this.transport.fetchText(entry.manifestUrl);
    const manifest = validateManifest(parseJson(manifestText, 'Manifest'));
    if (manifest.id !== entry.id || manifest.version !== entry.version) {
      throw new Error('Katalog und Paket-Manifest stimmen nicht überein.');
    }
    if (manifest.bundled) throw new Error('Ein herunterladbares Paket darf nicht als bundled markiert sein.');
    if (compareSemver(this.appVersion, manifest.minimumAppVersion) < 0) {
      throw new Error(`App-Version ${manifest.minimumAppVersion} oder neuer erforderlich.`);
    }

    await this.assertDependencies(manifest.dependencies ?? []);

    options.onPhase?.('contents');
    const contentsText = await this.transport.fetchText(entry.contentsUrl);
    const payloadValue = parseJson(contentsText, 'Paketinhalt');
    const payload = validatePayload(payloadValue, manifest);

    options.onPhase?.('checksum');
    await this.assertChecksum(manifest.checksum, payloadValue);

    options.onPhase?.('installing');
    // Storage performs one transaction. A failed validation or download never
    // replaces the previously installed version.
    await this.repository.installPack(manifest, payload, 'downloaded');
    // Verify that the newly enabled merged catalog remains internally valid.
    await this.repository.loadEnabledContent();
    options.onPhase?.('done');
  }

  async remove(packId: string): Promise<void> {
    await this.repository.removePack(packId);
  }

  private async assertChecksum(expectedValue: string, payloadValue: unknown): Promise<void> {
    if (!expectedValue.startsWith('sha256:')) throw new Error('Das Paket hat keinen gültigen SHA-256-Checksum.');
    const expected = expectedValue.slice('sha256:'.length).toLowerCase();
    const actual = (await this.hash(canonicalJson(payloadValue))).toLowerCase();
    if (actual !== expected) throw new Error('Checksum-Prüfung fehlgeschlagen. Das Paket wurde nicht installiert.');
  }

  private async assertDependencies(dependencies: Array<{ packId: string; minimumVersion?: string }>): Promise<void> {
    const installed = new Map((await this.storage.listContentPacks({ enabledOnly: true })).map((pack) => [pack.manifest.id, pack.manifest.version]));
    for (const dependency of dependencies) {
      const version = installed.get(dependency.packId);
      if (!version) throw new Error(`Benötigtes Paket fehlt: ${dependency.packId}`);
      if (dependency.minimumVersion && compareSemver(version, dependency.minimumVersion) < 0) {
        throw new Error(`${dependency.packId} muss mindestens Version ${dependency.minimumVersion} haben.`);
      }
    }
  }
}

let singleton: PackManager | null = null;

export async function getPackManager(): Promise<PackManager> {
  if (singleton) return singleton;
  const storage = await getStorage();
  singleton = new PackManager(storage, getContentRepository(storage));
  return singleton;
}

export function __setPackManager(manager: PackManager | null): void {
  singleton = manager;
}

function parseJson(text: string, label: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(`${label} enthält ungültiges JSON.`);
  }
}

export function compareSemver(a: string, b: string): number {
  const av = a.split('.').map((value) => Number.parseInt(value, 10) || 0);
  const bv = b.split('.').map((value) => Number.parseInt(value, 10) || 0);
  for (let index = 0; index < 3; index += 1) {
    const difference = (av[index] ?? 0) - (bv[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}
