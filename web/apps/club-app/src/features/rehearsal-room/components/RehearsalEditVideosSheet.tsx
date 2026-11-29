import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { VIDEOS_TITLE } from '../edit-copy';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditVideoList } from './RehearsalEditVideoList';

interface RehearsalEditVideosSheetProps {
  open: boolean;
  onShow: (videoId: number) => void;
  onClose: () => void;
}

export const RehearsalEditVideosSheet: FC<RehearsalEditVideosSheetProps> = ({
  open,
  onShow,
  onClose,
}) => (
  <KkBottomDrawer open={open} label={VIDEOS_TITLE} closeLabel={CLOSE_LABEL} onClose={onClose}>
    <KkRehearsalEditor.Sheet>
      <RehearsalEditVideoList onShow={onShow} />
    </KkRehearsalEditor.Sheet>
  </KkBottomDrawer>
);
