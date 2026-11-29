import type { FC } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import type { CastPerson } from '@/features/running-order/schemas';
import type { StudioScreenContext } from '../hooks/use-studio-screen';
import { useStudioScreen } from '../hooks/use-studio-screen';
import { ActStudioEditor } from './ActStudioEditor';

interface ActStudioBodyProps {
  actId: number;
  title: string;
  studio: ActStudio;
  viewerId: number | null;
  canEdit: boolean;
  cast: readonly CastPerson[];
  context: StudioScreenContext;
}

export const ActStudioBody: FC<ActStudioBodyProps> = ({
  actId,
  title,
  studio,
  viewerId,
  canEdit,
  cast,
  context,
}) => {
  const screen = useStudioScreen(actId, studio, viewerId, canEdit, cast, context);

  if (screen.editor === null) {
    return null;
  }

  return <ActStudioEditor actId={actId} title={title} studio={studio} screen={screen} />;
};
