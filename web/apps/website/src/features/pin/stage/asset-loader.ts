import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { PinModelId } from '../pin-assets';
import { PIN_HERO_MODELS, PIN_MODEL_URLS } from '../pin-assets';

export class PinAssetError extends Error {
  constructor(asset: string, reason: string) {
    super(`Pin asset ${asset}: ${reason}`);
    this.name = 'PinAssetError';
  }
}

interface ModelEntry {
  priority: number;
  loaded: number;
  total: number;
  started: boolean;
  result: GLTF | null;
  promise: Promise<GLTF>;
  resolve: (gltf: GLTF) => void;
  reject: (error: Error) => void;
}

export interface AssetLoader {
  request: (id: PinModelId, priority: number) => Promise<GLTF>;
  prioritise: (id: PinModelId, priority: number) => void;
  model: (id: PinModelId) => GLTF | null;
  progressOf: (ids: readonly PinModelId[]) => number;
  failure: () => Error | null;
}

const MAX_PARALLEL = 2;

const readBody = async (
  response: Response,
  onBytes: (loaded: number, total: number) => void,
): Promise<ArrayBuffer> => {
  const total = Number(response.headers.get('content-length') ?? 0);
  const reader = response.body?.getReader();
  if (reader === undefined) {
    const buffer = await response.arrayBuffer();
    onBytes(buffer.byteLength, buffer.byteLength);
    return buffer;
  }
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    chunks.push(value);
    loaded += value.byteLength;
    onBytes(loaded, Math.max(total, loaded));
  }
  const body = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  onBytes(loaded, loaded);
  return body.buffer;
};

const createAssetLoader = (): AssetLoader => {
  const gltfLoader = new GLTFLoader();
  let decoder: Promise<void> | null = null;

  const decoderReady = (): Promise<void> => {
    decoder ??= import('three/addons/libs/meshopt_decoder.module.js')
      .then(({ MeshoptDecoder }) => {
        gltfLoader.setMeshoptDecoder(MeshoptDecoder);
      })
      .catch((error: Error) => {
        decoder = null;
        throw error;
      });
    return decoder;
  };

  const fetchBody = async (id: PinModelId, entry: ModelEntry): Promise<ArrayBuffer> => {
    const response = await fetch(PIN_MODEL_URLS[id]);
    if (!response.ok) {
      throw new PinAssetError(id, `HTTP ${response.status}`);
    }
    return readBody(response, (loaded, total) => {
      entry.loaded = loaded;
      entry.total = total;
    });
  };
  const entries = new Map<PinModelId, ModelEntry>();
  let active = 0;
  let failure: Error | null = null;

  const entryOf = (id: PinModelId, priority: number): ModelEntry => {
    const existing = entries.get(id);
    if (existing !== undefined) {
      existing.priority = Math.min(existing.priority, priority);
      return existing;
    }
    let resolve: (gltf: GLTF) => void = () => {};
    let reject: (error: Error) => void = () => {};
    const promise = new Promise<GLTF>((onResolve, onReject) => {
      resolve = onResolve;
      reject = onReject;
    });
    const entry: ModelEntry = {
      priority,
      loaded: 0,
      total: 0,
      started: false,
      result: null,
      promise,
      resolve,
      reject,
    };
    entries.set(id, entry);
    return entry;
  };

  const load = async (id: PinModelId, entry: ModelEntry): Promise<void> => {
    try {
      const [buffer] = await Promise.all([fetchBody(id, entry), decoderReady()]);
      const gltf = await gltfLoader.parseAsync(buffer, '');
      entry.result = gltf;
      entry.resolve(gltf);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'load failed';
      const assetError = error instanceof PinAssetError ? error : new PinAssetError(id, reason);
      failure = assetError;
      entry.reject(assetError);
    }
  };

  const pump = (): void => {
    while (active < MAX_PARALLEL) {
      const next = [...entries.entries()]
        .filter(([, entry]) => !entry.started)
        .sort(([, a], [, b]) => a.priority - b.priority)[0];
      if (next === undefined) {
        return;
      }
      const [id, entry] = next;
      entry.started = true;
      active += 1;
      void load(id, entry).finally(() => {
        active -= 1;
        pump();
      });
    }
  };

  return {
    request: (id, priority) => {
      const entry = entryOf(id, priority);
      pump();
      return entry.promise;
    },
    prioritise: (id, priority) => {
      const entry = entryOf(id, priority);
      if (!entry.started) {
        entry.priority = priority;
      }
      entry.promise.catch(() => {});
      pump();
    },
    model: (id) => entries.get(id)?.result ?? null,
    progressOf: (ids) => {
      let loaded = 0;
      let total = 0;
      for (const id of ids) {
        const entry = entries.get(id);
        if (entry !== undefined && entry.total > 0) {
          loaded += entry.loaded;
          total += entry.total;
        }
      }
      return total === 0 ? 0 : loaded / total;
    },
    failure: () => failure,
  };
};

export const pinAssets: AssetLoader = createAssetLoader();

for (const id of PIN_HERO_MODELS) {
  pinAssets.request(id, 0).catch(() => {});
}
