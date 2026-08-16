import rawManifest from '@/content/packs/bundled/alltag-grundlagen/manifest.json';
import rawContents from '@/content/packs/bundled/alltag-grundlagen/contents.json';
import type { ContentPackManifest, ContentPackPayload } from '@/content/types';
import { validateManifest, validatePayload } from '@/content/validatePack';

export function loadBundledCorePack(): { manifest: ContentPackManifest; payload: ContentPackPayload } {
  const manifest = validateManifest(rawManifest);
  const payload = validatePayload(rawContents, manifest);
  return { manifest, payload };
}
