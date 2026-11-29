import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { FORMATION_PICTURE_LABEL, WAY_PICTURE_LABEL } from '../edit-copy';
import { FormationContext } from '../formation-context';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useFormationMode } from '../hooks/use-formation-mode';
import type { RehearsalLink } from '../rehearsal-links';
import { RehearsalEditFormationPanel } from './RehearsalEditFormationPanel';
import { RehearsalEditFormationSheets } from './RehearsalEditFormationSheets';
import { RehearsalEditFormationStage } from './RehearsalEditFormationStage';
import { RehearsalEditFormationTools } from './RehearsalEditFormationTools';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditStagePicture } from './RehearsalEditStagePicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditWayStage } from './RehearsalEditWayStage';
import { RehearsalEditWayTools } from './RehearsalEditWayTools';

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
  const { wide } = useEditor();
  const formation = useFormationMode(stepId, onLeave);
  const picture = useEditPicture(null);

  if (formation === null) {
    return editor === null ? null : (
      <Navigate to={editor.to} params={editor.params} search={editor.search} replace />
    );
  }

  const shapeTools = wide ? <RehearsalEditFormationPanel /> : <RehearsalEditFormationTools />;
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
        tools: shapeTools,
        sheets: wide ? null : <RehearsalEditFormationSheets />,
      };
  const density = wide ? 'track' : 'strip';

  return (
    <FormationContext value={formation}>
      <RehearsalEditFrame
        picture={zone.picture}
        mini={<RehearsalEditMini picture={picture} swappable={false} />}
        strip={
          <RehearsalEditStrip
            songs={null}
            songList={null}
            pickedStepId={stepId}
            density={density}
          />
        }
        tools={zone.tools}
      />
      {zone.sheets}
    </FormationContext>
  );
};
