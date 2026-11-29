import { useEffect, useRef, useState } from 'react';
import { songsAddedOf } from '../edit-copy';
import type { EditorScreen } from './use-editor-screen';
import type { SongFiles } from './use-song-files';
import { useSongFiles } from './use-song-files';

export interface SongIntake {
  files: SongFiles;
  add: (beforeSongId: number | null) => void;
  busy: boolean;
}

export const useSongIntake = (
  screen: EditorScreen,
  openCrop: (songId: number) => void,
): SongIntake => {
  const { actId, writes, undo } = screen;
  const [beforeSongId, setBeforeSongId] = useState<number | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const files = useSongFiles(actId, true, (mediaItemIds) => {
    undo.clear();
    void writes.add
      .mutateAsync({ mediaItemIds, beforeSongId })
      .then((added) => {
        undo.offer({
          text: songsAddedOf(added.length),
          fact: null,
          run: () => writes.remove.mutateAsync(added),
        });
        const [only, ...more] = added;
        if (only !== undefined && more.length === 0 && mounted.current) {
          openCrop(only);
        }
      })
      .catch(() => undefined);
  });

  return {
    files,
    add: (before) => {
      setBeforeSongId(before);
      files.open();
    },
    busy: writes.add.isPending,
  };
};
