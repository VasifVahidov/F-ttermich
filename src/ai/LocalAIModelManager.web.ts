import type { LocalAIModelId } from './modelCatalog';
import type { LocalAIInstallState } from './LocalAIModelManager.native';

const KEY = 'fuettermich.local-ai-state.v1';
const INITIAL: LocalAIInstallState = {
  installedModelId: null,
  installedUri: null,
  installedSizeBytes: 0,
  firstRunPromptHandled: false,
  updatedAt: null,
};

function read(): LocalAIInstallState {
  if (typeof window === 'undefined') return INITIAL;
  try { return { ...INITIAL, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return INITIAL; }
}
function write(state: LocalAIInstallState) {
  if (typeof window !== 'undefined') localStorage.setItem(KEY, JSON.stringify(state));
  return state;
}
export async function getLocalAIInstallState() { return read(); }
export async function markLocalAIFirstRunHandled() { return write({ ...read(), firstRunPromptHandled: true, updatedAt: new Date().toISOString() }); }
export async function installLocalAIModel(_id: LocalAIModelId, _onProgress?: (progress: number) => void): Promise<LocalAIInstallState> {
  throw new Error('Large on-device AI models are available in the iOS and Android app, not the web build.');
}
export async function removeLocalAIModel(_id?: LocalAIModelId) { return write({ ...read(), installedModelId: null, installedUri: null, installedSizeBytes: 0, updatedAt: new Date().toISOString() }); }
export async function availableLocalAIStorageBytes(): Promise<number | null> { return null; }
