import bundledRegistry from '@/content/registry/developmentRegistry.json';
import type { LoadedPackRegistry, PackRegistry } from '@/content/registry/types';
import { validateRegistry } from '@/content/registry/validateRegistry';
import { DefaultPackTransport, type PackTransport } from '@/content/registry/PackTransport';

export class PackRegistryClient {
  constructor(
    private readonly transport: PackTransport = new DefaultPackTransport(),
    private readonly registryUrl: string | undefined = process.env.EXPO_PUBLIC_PACK_REGISTRY_URL,
  ) {}

  async load(): Promise<LoadedPackRegistry> {
    if (!this.registryUrl) {
      return { registry: validateRegistry(bundledRegistry), source: 'bundled-fallback' };
    }

    try {
      const text = await this.transport.fetchText(this.registryUrl);
      const parsed = JSON.parse(text) as unknown;
      const registry = resolveRegistryUrls(validateRegistry(parsed), this.registryUrl);
      return { registry, source: 'remote' };
    } catch (error) {
      return {
        registry: validateRegistry(bundledRegistry),
        source: 'bundled-fallback',
        warning: `Online-Katalog nicht erreichbar: ${messageOf(error)}`,
      };
    }
  }
}

export function loadBundledDevelopmentRegistry(): PackRegistry {
  return validateRegistry(bundledRegistry);
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Unbekannter Fehler';
}

function resolveRegistryUrls(registry: PackRegistry, registryUrl: string): PackRegistry {
  return {
    ...registry,
    packs: registry.packs.map((pack) => ({
      ...pack,
      manifestUrl: resolvePackUrl(pack.manifestUrl, registryUrl),
      contentsUrl: resolvePackUrl(pack.contentsUrl, registryUrl),
    })),
  };
}

function resolvePackUrl(value: string, base: string): string {
  if (!value || value.startsWith('embedded://')) return value;
  return new URL(value, base).toString();
}
