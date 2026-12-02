import { useState, useSyncExternalStore } from 'react';
import type { VideoUploadEntry } from '../video-upload-store';
import {
  dismissFailedUploads,
  dismissFailedVideos,
  readVideoUploads,
  resumeVideos,
  sendVideos,
  subscribeToVideoUploads,
} from '../video-upload-store';
import type { SongFilePick, SongFileRow } from './use-song-files';

export interface VideoUploads {
  pick: SongFilePick;
  open: () => void;
  rows: readonly SongFileRow[];
  dismiss: () => void;
  resume: () => void;
  addingMediaIds: readonly number[];
  sentMediaIds: readonly number[];
  dismissedIds: readonly number[];
  dismissVideos: (videoIds: readonly number[]) => void;
}

const isShownAsUpload = (entry: VideoUploadEntry): boolean =>
  entry.mediaItemId === null || entry.failure !== null;

const addingMediaIdsOf = (entries: readonly VideoUploadEntry[]): number[] =>
  entries.flatMap((entry) =>
    entry.adding && entry.mediaItemId !== null ? [entry.mediaItemId] : [],
  );

export const useVideoUploads = (actId: number | null): VideoUploads => {
  const uploads = useSyncExternalStore(subscribeToVideoUploads, () => readVideoUploads(actId));
  const [input, setInput] = useState<HTMLInputElement | null>(null);

  return {
    pick: {
      multiple: true,
      inputRef: setInput,
      onChosen: (event) => {
        const picked = [...(event.target.files ?? [])];
        event.target.value = '';
        if (actId !== null && picked.length > 0) {
          sendVideos(actId, picked);
        }
      },
    },
    open: () => {
      input?.click();
    },
    rows: uploads.entries.filter(isShownAsUpload),
    dismiss: () => {
      if (actId !== null) {
        dismissFailedUploads(actId);
      }
    },
    resume: () => {
      if (actId !== null) {
        resumeVideos(actId);
      }
    },
    addingMediaIds: addingMediaIdsOf(uploads.entries),
    sentMediaIds: uploads.sentMediaIds,
    dismissedIds: uploads.dismissedIds,
    dismissVideos: (videoIds) => {
      if (actId !== null) {
        dismissFailedVideos(actId, videoIds);
      }
    },
  };
};
