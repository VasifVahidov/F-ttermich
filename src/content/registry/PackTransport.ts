import { readEmbeddedDocument } from '@/content/registry/embeddedTransport';

export interface PackTransport {
  fetchText(url: string): Promise<string>;
}

export class DefaultPackTransport implements PackTransport {
  constructor(private readonly timeoutMs = 15_000) {}

  async fetchText(url: string): Promise<string> {
    const embedded = readEmbeddedDocument(url);
    if (embedded !== null) return embedded;

    assertAllowedUrl(url);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Download failed (${response.status})`);
      return await response.text();
    } finally {
      clearTimeout(timeout);
    }
  }
}

function assertAllowedUrl(url: string): void {
  const parsed = new URL(url);
  const localDevelopment = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && localDevelopment)) {
    throw new Error('Pack downloads require HTTPS. HTTP is only allowed for localhost development.');
  }
}
