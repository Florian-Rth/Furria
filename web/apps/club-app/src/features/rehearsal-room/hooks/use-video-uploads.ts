import { useState } from 'react';
import { useVideoWrites } from '../api';
import type { SongFilePick, SongFileRow } from './use-song-files';
import { useSongFiles } from './use-song-files';

export interface VideoUploads {
  pick: SongFilePick;
  open: () => void;
  rows: readonly SongFileRow[];
  dismiss: () => void;
  addedIds: readonly number[];
}

const NO_ACT = 0;

export const useVideoUploads = (actId: number | null): VideoUploads => {
  const writes = useVideoWrites(actId ?? NO_ACT);
  const [addedIds, setAddedIds] = useState<readonly number[]>([]);
  const files = useSongFiles(actId ?? NO_ACT, true, (mediaItemIds) => {
    for (const mediaItemId of mediaItemIds) {
      void writes.add
        .mutateAsync(mediaItemId)
        .then(({ videoId }) => {
          setAddedIds((current) => [...current, videoId]);
        })
        .catch(() => undefined);
    }
  });

  return {
    pick: files.pick,
    open: files.open,
    rows: files.rows,
    dismiss: files.dismiss,
    addedIds,
  };
};
