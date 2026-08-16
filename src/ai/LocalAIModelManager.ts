// Node/test fallback. Metro selects .native.ts or .web.ts on devices.
import type { LocalAIModelId } from './modelCatalog';

export type LocalAIInstallState = {
  installedModelId: LocalAIModelId | null;
  installedUri: string | null;
  installedSizeBytes: number;
  firstRunPromptHandled: boolean;
  updatedAt: string | null;
};

const state: LocalAIInstallState = { installedModelId: null, installedUri: null, installedSizeBytes: 0, firstRunPromptHandled: false, updatedAt: null };
export async function getLocalAIInstallState() { return { ...state }; }
export async function markLocalAIFirstRunHandled() { state.firstRunPromptHandled = true; state.updatedAt = new Date().toISOString(); return { ...state }; }
export async function installLocalAIModel(_id: LocalAIModelId, _onProgress?: (progress: number) => void): Promise<LocalAIInstallState> { throw new Error('Local AI model installation requires iOS or Android.'); }
export async function removeLocalAIModel(_id?: LocalAIModelId) { state.installedModelId = null; state.installedUri = null; state.installedSizeBytes = 0; return { ...state }; }
export async function availableLocalAIStorageBytes(): Promise<number | null> { return null; }
