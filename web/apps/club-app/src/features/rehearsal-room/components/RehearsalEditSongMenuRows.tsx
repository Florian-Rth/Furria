import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { REMOVE, RENAME, REPLACE } from '../edit-copy';
import type { SongMenu } from '../hooks/use-song-menu';

interface RehearsalEditSongMenuRowsProps {
  menu: SongMenu;
}

export const RehearsalEditSongMenuRows: FC<RehearsalEditSongMenuRowsProps> = ({ menu }) => (
  <>
    <KkRehearsalPractice.MenuRow
      label={RENAME}
      icon="text"
      value={menu.name}
      onSelect={menu.rename}
    />
    <KkRehearsalPractice.MenuRow label={REPLACE} icon="upload" onSelect={menu.replace} />
    <KkRehearsalPractice.MenuRow
      label={REMOVE}
      icon="delete"
      tone="danger"
      onSelect={menu.remove}
    />
  </>
);
