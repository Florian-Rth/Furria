import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { FORMATION_PICTURE_LABEL, WAY_PICTURE_LABEL } from '../edit-copy';
import { FormationContext } from '../formation-context';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useFormationMode } from '../hooks/use-formation-mode';
import { RehearsalEditBackToLine } from './RehearsalEditBackToLine';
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
  onLeave: () => void;
}

export const RehearsalEditFormation: FC<RehearsalEditFormationProps> = ({
  stepId,
  way,
  onLeave,
}) => {
  const { wide } = useEditor();
  const formation = useFormationMode(stepId, onLeave);
  const picture = useEditPicture(null);

  if (formation === null) {
    return <RehearsalEditBackToLine />;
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
        strip={<RehearsalEditStrip pickedStepId={stepId} density={density} />}
        tools={zone.tools}
      />
      {zone.sheets}
    </FormationContext>
  );
};
