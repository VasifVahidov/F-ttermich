import { Directory, File, Paths } from 'expo-file-system';
import { getLocalAIModel, type LocalAIModelId } from './modelCatalog';

export type LocalAIInstallState = {
  installedModelId: LocalAIModelId | null;
  installedUri: string | null;
  installedSizeBytes: number;
  firstRunPromptHandled: boolean;
  updatedAt: string | null;
};

const INITIAL_STATE: LocalAIInstallState = {
  installedModelId: null,
  installedUri: null,
  installedSizeBytes: 0,
  firstRunPromptHandled: false,
  updatedAt: null,
};

const MODEL_DIR_NAME = 'local-ai-models';
const STATE_FILE_NAME = 'local-ai-state.json';

function modelDirectory(): Directory {
  return new Directory(Paths.document, MODEL_DIR_NAME);
}

function stateFile(): File {
  return new File(Paths.document, STATE_FILE_NAME);
}

function ensureModelDirectory(): Directory {
  const dir = modelDirectory();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

function safeReadState(): LocalAIInstallState {
  try {
    const file = stateFile();
    if (!file.exists) return INITIAL_STATE;
    const parsed = JSON.parse(file.textSync()) as Partial<LocalAIInstallState>;
    return { ...INITIAL_STATE, ...parsed };
  } catch {
    return INITIAL_STATE;
  }
}

function saveState(state: LocalAIInstallState): void {
  const file = stateFile();
  if (!file.exists) file.create({ intermediates: true, overwrite: true });
  file.write(JSON.stringify(state));
}

function hydrateInstalledFile(state: LocalAIInstallState): LocalAIInstallState {
  if (!state.installedModelId) return { ...state, installedUri: null, installedSizeBytes: 0 };
  const model = getLocalAIModel(state.installedModelId);
  const file = new File(ensureModelDirectory(), model.fileName);
  if (!file.exists) {
    return { ...state, installedModelId: null, installedUri: null, installedSizeBytes: 0 };
  }
  return {
    ...state,
    installedUri: file.uri,
    installedSizeBytes: typeof file.size === 'number' ? file.size : state.installedSizeBytes,
  };
}

export async function getLocalAIInstallState(): Promise<LocalAIInstallState> {
  const hydrated = hydrateInstalledFile(safeReadState());
  saveState(hydrated);
  return hydrated;
}

export async function markLocalAIFirstRunHandled(): Promise<LocalAIInstallState> {
  const current = hydrateInstalledFile(safeReadState());
  const next = { ...current, firstRunPromptHandled: true, updatedAt: new Date().toISOString() };
  saveState(next);
  return next;
}

export async function installLocalAIModel(id: LocalAIModelId, onProgress?: (progress: number) => void): Promise<LocalAIInstallState> {
  const model = getLocalAIModel(id);
  const dir = ensureModelDirectory();
  const target = new File(dir, model.fileName);

  if (!target.exists) {
    // FileSystem writes network chunks directly to the destination file. Never
    // use response.arrayBuffer() for a multi-GB model: that would duplicate the
    // model inside the JavaScript heap and can kill a phone with memory pressure.
    await File.downloadFileAsync(model.downloadUrl, target, {
      idempotent: true,
      onProgress: ({ bytesWritten, totalBytes }) => {
        if (totalBytes > 0) onProgress?.(Math.min(1, bytesWritten / totalBytes));
      },
    });
  }
  onProgress?.(1);

  const previous = hydrateInstalledFile(safeReadState());
  if (previous.installedModelId && previous.installedModelId !== id) {
    const oldModel = getLocalAIModel(previous.installedModelId);
    const oldFile = new File(dir, oldModel.fileName);
    if (oldFile.exists) oldFile.delete();
  }

  const next: LocalAIInstallState = {
    installedModelId: id,
    installedUri: target.uri,
    installedSizeBytes: typeof target.size === 'number' ? target.size : model.sizeBytes,
    firstRunPromptHandled: true,
    updatedAt: new Date().toISOString(),
  };
  saveState(next);
  return next;
}

export async function removeLocalAIModel(id?: LocalAIModelId): Promise<LocalAIInstallState> {
  const current = hydrateInstalledFile(safeReadState());
  const targetId = id ?? current.installedModelId;
  if (targetId) {
    const model = getLocalAIModel(targetId);
    const file = new File(ensureModelDirectory(), model.fileName);
    if (file.exists) file.delete();
  }

  const next: LocalAIInstallState = {
    ...current,
    installedModelId: current.installedModelId === targetId ? null : current.installedModelId,
    installedUri: current.installedModelId === targetId ? null : current.installedUri,
    installedSizeBytes: current.installedModelId === targetId ? 0 : current.installedSizeBytes,
    updatedAt: new Date().toISOString(),
  };
  saveState(next);
  return next;
}

export async function availableLocalAIStorageBytes(): Promise<number | null> {
  try {
    return typeof Paths.availableDiskSpace === 'number' ? Paths.availableDiskSpace : null;
  } catch {
    return null;
  }
}
