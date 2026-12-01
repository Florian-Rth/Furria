import { useState } from 'react';
import type { ChainSong } from '../edit-view';
import type { EditorSongs } from './use-editor-songs';
import type { NamingTarget } from './use-naming';

export interface SongMenu {
  open: boolean;
  name: string;
  openMenu: () => void;
  close: () => void;
  rename: () => void;
  replace: () => void;
  remove: () => void;
}

export const useSongMenu = (
  songs: EditorSongs,
  selected: ChainSong,
  onReplace: (chainSong: ChainSong) => void,
  startNaming: (target: NamingTarget) => void,
): SongMenu => {
  const [open, setOpen] = useState(false);
  const close = (): void => {
    setOpen(false);
  };
  const closingMenu =
    (action: () => void): (() => void) =>
    () => {
      close();
      if (!songs.busy) {
        action();
      }
    };

  return {
    open,
    name: selected.name,
    openMenu: () => {
      setOpen(true);
    },
    close,
    rename: closingMenu(() => {
      startNaming({
        kind: 'song',
        songId: selected.song.songId,
        name: selected.song.name,
        title: selected.name,
      });
    }),
    replace: closingMenu(() => {
      onReplace(selected);
    }),
    remove: closingMenu(songs.remove),
  };
};
