import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { FORMATION_PICTURE_LABEL, WAY_PICTURE_LABEL } from '../edit-copy';
import { FormationContext } from '../formation-context';
import { useFormationMode } from '../hooks/use-formation-mode';
import type { RehearsalLink } from '../rehearsal-links';
import { RehearsalEditFormationSheets } from './RehearsalEditFormationSheets';
import { RehearsalEditFormationStage } from './RehearsalEditFormationStage';
import { RehearsalEditFormationTools } from './RehearsalEditFormationTools';
import { RehearsalEditStagePicture } from './RehearsalEditStagePicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditWayStage } from './RehearsalEditWayStage';
import { RehearsalEditWayTools } from './RehearsalEditWayTools';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditFormationProps {
  stepId: number | null;
  way: boolean;
  editor: RehearsalLink | null;
  onLeave: () => void;
}

export const RehearsalEditFormation: FC<RehearsalEditFormationProps> = ({
  stepId,
  way,
  editor,
  onLeave,
}) => {
  const { practice } = useEditor();
  const formation = useFormationMode(stepId, onLeave);

  if (formation === null) {
    return editor === null ? null : (
      <Navigate to={editor.to} params={editor.params} search={editor.search} replace />
    );
  }

  const zone = way
    ? {
        picture: (
          <RehearsalEditStagePicture label={WAY_PICTURE_LABEL}>
            <RehearsalEditWayStage />
          </RehearsalEditStagePicture>
        ),
        tools: <RehearsalEditWayTools />,
        sheets: null,
      }
    : {
        picture: (
          <RehearsalEditStagePicture label={FORMATION_PICTURE_LABEL}>
            <RehearsalEditFormationStage />
          </RehearsalEditStagePicture>
        ),
        tools: <RehearsalEditFormationTools />,
        sheets: <RehearsalEditFormationSheets />,
      };

  return (
    <FormationContext value={formation}>
      {zone.picture}
      <RehearsalEditStrip songs={null} songList={null} pickedStepId={stepId} density="strip" />
      <RehearsalPracticeDock practice={practice} />
      {zone.tools}
      {zone.sheets}
    </FormationContext>
  );
};
