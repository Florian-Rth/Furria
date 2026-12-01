import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { SONG_MORE } from '../edit-copy';
import type { SongMenu } from '../hooks/use-song-menu';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditSongMenuRows } from './RehearsalEditSongMenuRows';

interface RehearsalEditSongMenuProps {
  menu: SongMenu;
}

export const RehearsalEditSongMenu: FC<RehearsalEditSongMenuProps> = ({ menu }) => (
  <KkBottomDrawer open={menu.open} label={SONG_MORE} closeLabel={CLOSE_LABEL} onClose={menu.close}>
    <KkRehearsalPractice.Menu>
      <RehearsalEditSongMenuRows menu={menu} />
    </KkRehearsalPractice.Menu>
  </KkBottomDrawer>
);
