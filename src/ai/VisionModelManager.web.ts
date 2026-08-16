export type VisionInstallState = { installed: boolean; modelUri: string | null; projectorUri: string | null; installedSizeBytes: number; updatedAt: string | null };
const state: VisionInstallState = { installed: false, modelUri: null, projectorUri: null, installedSizeBytes: 0, updatedAt: null };
export async function getVisionInstallState() { return { ...state }; }
export async function installVisionModel(_onProgress?: (progress: number) => void): Promise<VisionInstallState> { throw new Error('On-device vision is available in the iOS and Android app, not the web build.'); }
export async function removeVisionModel(): Promise<VisionInstallState> { return { ...state }; }
