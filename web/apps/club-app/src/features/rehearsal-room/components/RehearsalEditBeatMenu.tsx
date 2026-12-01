import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { BEAT_MORE } from '../edit-copy';
import type { BeatMenu } from '../hooks/use-song-beat';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditBeatMenuRows } from './RehearsalEditBeatMenuRows';

interface RehearsalEditBeatMenuProps {
  menu: BeatMenu;
}

export const RehearsalEditBeatMenu: FC<RehearsalEditBeatMenuProps> = ({ menu }) => (
  <KkBottomDrawer open={menu.open} label={BEAT_MORE} closeLabel={CLOSE_LABEL} onClose={menu.close}>
    <KkRehearsalPractice.Menu>
      <RehearsalEditBeatMenuRows menu={menu} />
    </KkRehearsalPractice.Menu>
  </KkBottomDrawer>
);
