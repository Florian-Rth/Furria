import { ActMusicView } from '@furria/studio/ActMusicView';
import type { FC } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import type { ActStudioPage } from '../hooks/use-act-studio-page';
import { useStudioScreen } from '../hooks/use-studio-screen';

interface ActMusicBodyProps {
  page: ActStudioPage;
  actId: number;
  studio: ActStudio;
}

export const ActMusicBody: FC<ActMusicBodyProps> = ({ page, actId, studio }) => {
  const screen = useStudioScreen(actId, studio, page.viewerId, page.canEdit, page.cast, {
    startEditing: true,
    startTool: 'video',
    tone: page.tone,
  });

  return <ActMusicView screen={screen} />;
};
