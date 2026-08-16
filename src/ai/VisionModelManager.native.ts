import { Directory, File, Paths } from 'expo-file-system';
import { PANTRY_VISION_MODEL } from './visionModel';

export type VisionInstallState = {
  installed: boolean;
  modelUri: string | null;
  projectorUri: string | null;
  installedSizeBytes: number;
  updatedAt: string | null;
};

const INITIAL: VisionInstallState = { installed: false, modelUri: null, projectorUri: null, installedSizeBytes: 0, updatedAt: null };
const DIR = 'local-ai-vision';
const STATE = 'local-ai-vision-state.json';

function directory() {
  const dir = new Directory(Paths.document, DIR);
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}
function stateFile() { return new File(Paths.document, STATE); }
function read(): VisionInstallState {
  try {
    const f = stateFile();
    if (!f.exists) return INITIAL;
    return { ...INITIAL, ...JSON.parse(f.textSync()) };
  } catch { return INITIAL; }
}
function write(s: VisionInstallState) {
  const f = stateFile();
  if (!f.exists) f.create({ intermediates: true, overwrite: true });
  f.write(JSON.stringify(s));
  return s;
}
function hydrate(s: VisionInstallState): VisionInstallState {
  const dir = directory();
  const model = new File(dir, PANTRY_VISION_MODEL.modelFileName);
  const projector = new File(dir, PANTRY_VISION_MODEL.projectorFileName);
  if (!model.exists || !projector.exists) return { ...s, installed: false, modelUri: null, projectorUri: null, installedSizeBytes: 0 };
  return {
    ...s,
    installed: true,
    modelUri: model.uri,
    projectorUri: projector.uri,
    installedSizeBytes: (typeof model.size === 'number' ? model.size : PANTRY_VISION_MODEL.modelSizeBytes) + (typeof projector.size === 'number' ? projector.size : PANTRY_VISION_MODEL.projectorSizeBytes),
  };
}

export async function getVisionInstallState() { return write(hydrate(read())); }

export async function installVisionModel(onProgress?: (progress: number) => void): Promise<VisionInstallState> {
  const dir = directory();
  const model = new File(dir, PANTRY_VISION_MODEL.modelFileName);
  const projector = new File(dir, PANTRY_VISION_MODEL.projectorFileName);
  const total = PANTRY_VISION_MODEL.totalSizeBytes;
  let modelWritten = model.exists && typeof model.size === 'number' ? model.size : 0;
  let projectorWritten = projector.exists && typeof projector.size === 'number' ? projector.size : 0;
  const emit = () => onProgress?.(Math.min(1, (modelWritten + projectorWritten) / total));
  emit();
  if (!model.exists) {
    await File.downloadFileAsync(PANTRY_VISION_MODEL.modelUrl, model, {
      idempotent: true,
      onProgress: ({ bytesWritten }) => { modelWritten = bytesWritten; emit(); },
    });
    modelWritten = typeof model.size === 'number' ? model.size : PANTRY_VISION_MODEL.modelSizeBytes;
  }
  if (!projector.exists) {
    await File.downloadFileAsync(PANTRY_VISION_MODEL.projectorUrl, projector, {
      idempotent: true,
      onProgress: ({ bytesWritten }) => { projectorWritten = bytesWritten; emit(); },
    });
    projectorWritten = typeof projector.size === 'number' ? projector.size : PANTRY_VISION_MODEL.projectorSizeBytes;
  }
  onProgress?.(1);
  return write({ installed: true, modelUri: model.uri, projectorUri: projector.uri, installedSizeBytes: modelWritten + projectorWritten, updatedAt: new Date().toISOString() });
}

export async function removeVisionModel(): Promise<VisionInstallState> {
  const dir = directory();
  for (const name of [PANTRY_VISION_MODEL.modelFileName, PANTRY_VISION_MODEL.projectorFileName]) {
    const f = new File(dir, name);
    if (f.exists) f.delete();
  }
  return write({ ...INITIAL, updatedAt: new Date().toISOString() });
}
