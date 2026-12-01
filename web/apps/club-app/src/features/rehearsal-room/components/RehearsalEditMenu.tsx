import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import type { FC } from 'react';
import { COUNT_SNAP_LABEL, EDITOR_MENU_LABEL, HISTORY_TITLE, VIDEO_ADD } from '../edit-copy';
import { useCountSnap } from '../hooks/use-count-snap';
import type { EditorMenu } from '../hooks/use-rehearsal-editor';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { SETTINGS_TITLE } from '../settings-copy';

interface RehearsalEditMenuProps {
  menu: EditorMenu;
}

export const RehearsalEditMenu: FC<RehearsalEditMenuProps> = ({ menu }) => {
  const countSnap = useCountSnap();

  return (
    <KkBottomDrawer
      open={menu.open}
      label={EDITOR_MENU_LABEL}
      closeLabel={CLOSE_LABEL}
      onClose={menu.close}
    >
      <KkRehearsalPractice.Menu>
        <KkSwitchRow
          label={COUNT_SNAP_LABEL}
          checked={countSnap.on}
          onChange={countSnap.toggle}
          stateChip={false}
        />
        <KkRehearsalPractice.MenuRow label={VIDEO_ADD} icon="videoAdd" onSelect={menu.addVideo} />
        <KkRehearsalPractice.MenuRow
          label={HISTORY_TITLE}
          icon="history"
          link={menu.history}
          onSelect={menu.close}
        />
        <KkRehearsalPractice.MenuRow label={SETTINGS_TITLE} icon="settings" link={menu.settings} />
      </KkRehearsalPractice.Menu>
    </KkBottomDrawer>
  );
};
