/**
 * Storage entry point. Native and modern browsers use SQLite. Anything
 * else (SSR, unsupported browser) transparently falls back to an
 * in-memory adapter so the app still opens without crashing.
 */
import type { StorageAdapter } from './adapter';
import { MemoryAdapter } from './memory';

export type { InstallContentPackInput, StorageAdapter, Snapshot } from './adapter';
export { MemoryAdapter } from './memory';

let cached: StorageAdapter | null = null;

async function pickAdapter(): Promise<StorageAdapter> {
  try {
    const { SqliteAdapter } = await import('./sqlite');
    return new SqliteAdapter();
  } catch {
    // expo-sqlite unavailable (SSR, plain Node, older browser).
    return new MemoryAdapter();
  }
}

export async function getStorage(): Promise<StorageAdapter> {
  if (cached) return cached;
  const adapter = await pickAdapter();
  await adapter.init();
  cached = adapter;
  return adapter;
}

/** Test helper: swap the singleton (used in Jest, and by DevSettings.reset). */
export function __setStorage(a: StorageAdapter | null): void {
  cached = a;
}
