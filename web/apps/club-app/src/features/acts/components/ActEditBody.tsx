import type { FC } from 'react';
import { ActStudioBody } from '@/features/act-studio/components/ActStudioBody';
import type { ActEditPage } from '../hooks/use-act-edit-page';
import type { ActStudio } from '../schemas';

interface ActEditBodyProps {
  page: ActEditPage;
  actId: number;
  studio: ActStudio;
  startStepId: number | null;
}

export const ActEditBody: FC<ActEditBodyProps> = ({ page, actId, studio, startStepId }) => {
  const tone = page.load.act?.group?.tone ?? null;
  const context = {
    startEditing: true,
    toggleEditing: page.finishEditing,
    stageEditor: true,
    tone,
    startStepId,
  };

  return (
    <ActStudioBody
      key={actId}
      actId={actId}
      title={page.title}
      studio={studio}
      viewerId={page.load.viewerId}
      canEdit={page.load.canEditStudio}
      cast={page.load.act?.cast ?? []}
      context={context}
    />
  );
};
