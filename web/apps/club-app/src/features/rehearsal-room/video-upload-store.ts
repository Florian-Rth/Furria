import type { UploadFailure } from '@furria/api-client/upload-failure';
import { songNameOf } from '@furria/studio/studio-copy';
import { requestVideoAdd } from '@/features/act-studio/requests';
import { throughStudioEditor } from '@/features/act-studio/studio-editor-store';
import { subscribeToSessionEnd, withFreshAccessToken } from '@/lib/api/session/session-store';
import { startUpload } from '@/lib/media/start-upload';
import { refreshAfter } from '@/lib/query/refresh-after';
import { queryClient } from '@/lib/query-client';

export interface VideoUploadEntry {
  key: string;
  name: string;
  share: number;
  waiting: boolean;
  failure: UploadFailure | null;
  mediaItemId: number | null;
  adding: boolean;
}

export interface ActVideoUploads {
  entries: readonly VideoUploadEntry[];
  sentMediaIds: readonly number[];
  dismissedIds: readonly number[];
}

const RESUMABLE_FAILURE: UploadFailure = 'interrupted';
const NO_UPLOADS: ActVideoUploads = { entries: [], sentMediaIds: [], dismissedIds: [] };

const acts = new Map<number, ActVideoUploads>();
const files = new Map<string, File>();
const listeners = new Set<() => void>();
let counter = 0;

const announce = (): void => {
  for (const listener of listeners) {
    listener();
  }
};

const uploadsOf = (actId: number): ActVideoUploads => acts.get(actId) ?? NO_UPLOADS;

const update = (actId: number, next: (current: ActVideoUploads) => ActVideoUploads): void => {
  acts.set(actId, next(uploadsOf(actId)));
  announce();
};

const changeEntry = (actId: number, key: string, patch: Partial<VideoUploadEntry>): void => {
  update(actId, (current) => ({
    ...current,
    entries: current.entries.map((entry) => (entry.key === key ? { ...entry, ...patch } : entry)),
  }));
};

const dropEntries = (actId: number, keys: readonly string[]): void => {
  for (const key of keys) {
    files.delete(key);
  }
  update(actId, (current) => ({
    ...current,
    entries: current.entries.filter((entry) => !keys.includes(entry.key)),
  }));
};

const remember = (actId: number, mediaItemId: number): void => {
  update(actId, (current) =>
    current.sentMediaIds.includes(mediaItemId)
      ? current
      : { ...current, sentMediaIds: [...current.sentMediaIds, mediaItemId] },
  );
};

const addToAct = async (actId: number, key: string, mediaItemId: number): Promise<void> => {
  changeEntry(actId, key, { mediaItemId, adding: true, failure: null });
  try {
    await throughStudioEditor(actId, () =>
      withFreshAccessToken((accessToken) => requestVideoAdd(actId, mediaItemId, accessToken)),
    );
    await refreshAfter(queryClient, ['actVideos']);
    dropEntries(actId, [key]);
  } catch {
    changeEntry(actId, key, { adding: false, failure: RESUMABLE_FAILURE });
  }
};

const send = async (actId: number, key: string, file: File): Promise<void> => {
  const handle = startUpload({ file, owner: { kind: 'act', id: actId } });
  handle.progress((progress) => {
    changeEntry(actId, key, { share: progress.share, waiting: progress.waiting });
  });
  const outcome = await handle.done;
  if (outcome.kind === 'failed') {
    changeEntry(actId, key, { failure: outcome.failure, waiting: false });
    return;
  }
  if (outcome.kind !== 'sent' || outcome.mediaItemId === null) {
    dropEntries(actId, [key]);
    return;
  }

  changeEntry(actId, key, { share: 1, waiting: false });
  remember(actId, outcome.mediaItemId);
  await addToAct(actId, key, outcome.mediaItemId);
};

const entryOf = (file: File): VideoUploadEntry => {
  counter += 1;

  return {
    key: `${Date.now()}-${counter}`,
    name: songNameOf(file.name),
    share: 0,
    waiting: false,
    failure: null,
    mediaItemId: null,
    adding: false,
  };
};

export const isResumableEntry = (entry: VideoUploadEntry): boolean =>
  entry.failure === RESUMABLE_FAILURE;

export const sendVideos = (actId: number, picked: readonly File[]): void => {
  const added = picked.map((file) => ({ entry: entryOf(file), file }));
  for (const { entry, file } of added) {
    files.set(entry.key, file);
  }
  update(actId, (current) => ({
    ...current,
    entries: [...current.entries, ...added.map(({ entry }) => entry)],
  }));
  for (const { entry, file } of added) {
    void send(actId, entry.key, file);
  }
};

export const resumeVideos = (actId: number): void => {
  for (const entry of uploadsOf(actId).entries.filter(isResumableEntry)) {
    const file = files.get(entry.key);
    if (entry.mediaItemId !== null) {
      void addToAct(actId, entry.key, entry.mediaItemId);
    } else if (file !== undefined) {
      changeEntry(actId, entry.key, { failure: null });
      void send(actId, entry.key, file);
    }
  }
};

export const dismissFailedUploads = (actId: number): void => {
  dropEntries(
    actId,
    uploadsOf(actId)
      .entries.filter((entry) => entry.failure !== null)
      .map((entry) => entry.key),
  );
};

export const dismissFailedVideos = (actId: number, videoIds: readonly number[]): void => {
  update(actId, (current) => ({
    ...current,
    dismissedIds: [...current.dismissedIds, ...videoIds],
  }));
};

export const readVideoUploads = (actId: number | null): ActVideoUploads =>
  actId === null ? NO_UPLOADS : uploadsOf(actId);

export const subscribeToVideoUploads = (listener: () => void): (() => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

subscribeToSessionEnd(() => {
  acts.clear();
  files.clear();
  announce();
});
