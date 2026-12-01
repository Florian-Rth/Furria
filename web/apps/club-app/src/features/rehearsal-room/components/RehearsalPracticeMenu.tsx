import type { PracticeVideo } from '@furria/studio/use-practice-video';
import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import type { KkFullscreen } from '@furria/ui/use-kk-fullscreen';
import type { FC } from 'react';
import type { PracticeMenu } from '../hooks/use-rehearsal-practice';
import { FULLSCREEN_LABEL, MIRRORED_LABEL, PRACTICE_MENU_LABEL } from '../practice-copy';
import { CLOSE_LABEL, EDIT_LABEL } from '../rehearsal-copy';

interface RehearsalPracticeMenuProps {
  video: PracticeVideo;
  fullscreen: KkFullscreen;
  menu: PracticeMenu;
}

export const RehearsalPracticeMenu: FC<RehearsalPracticeMenuProps> = ({
  video,
  fullscreen,
  menu,
}) => {
  const showFullscreen = (): void => {
    menu.close();
    fullscreen.toggle();
  };
  const edit =
    menu.editor === null ? null : (
      <KkRehearsalPractice.MenuRow label={EDIT_LABEL} icon="edit" link={menu.editor} />
    );

  return (
    <KkBottomDrawer
      open={menu.open}
      label={PRACTICE_MENU_LABEL}
      closeLabel={CLOSE_LABEL}
      onClose={menu.close}
    >
      <KkRehearsalPractice.Menu>
        <KkSwitchRow
          label={MIRRORED_LABEL}
          checked={video.mirrored}
          onChange={video.toggleMirror}
          stateChip={false}
        />
        <KkRehearsalPractice.MenuRow
          label={FULLSCREEN_LABEL}
          icon="fullscreen"
          onSelect={showFullscreen}
        />
        {edit}
      </KkRehearsalPractice.Menu>
    </KkBottomDrawer>
  );
};
