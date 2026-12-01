import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { FORMATION_PICTURE_LABEL, WALK_PICTURE_LABEL, WAY_PICTURE_LABEL } from '../edit-copy';
import type { PicturePane } from '../hooks/use-rehearsal-editor';
import { useStripWalks } from '../hooks/use-strip-walks';
import { RehearsalEditFormationSheets } from './RehearsalEditFormationSheets';
import { RehearsalEditFormationStage } from './RehearsalEditFormationStage';
import { RehearsalEditFormationTools } from './RehearsalEditFormationTools';
import { RehearsalEditPlay } from './RehearsalEditPlay';
import { RehearsalEditStageLayers } from './RehearsalEditStageLayers';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditWalkStage } from './RehearsalEditWalkStage';
import { RehearsalEditWalkTools } from './RehearsalEditWalkTools';
import { RehearsalEditWayStage } from './RehearsalEditWayStage';
import { RehearsalEditWayTools } from './RehearsalEditWayTools';

interface PhonePane {
  label: string;
  PaneStage: FC;
  PaneTools: FC;
  PaneSheets: FC | null;
}

const PHONE_PANES: Record<PicturePane, PhonePane> = {
  formation: {
    label: FORMATION_PICTURE_LABEL,
    PaneStage: RehearsalEditFormationStage,
    PaneTools: RehearsalEditFormationTools,
    PaneSheets: RehearsalEditFormationSheets,
  },
  way: {
    label: WAY_PICTURE_LABEL,
    PaneStage: RehearsalEditWayStage,
    PaneTools: RehearsalEditWayTools,
    PaneSheets: null,
  },
  walk: {
    label: WALK_PICTURE_LABEL,
    PaneStage: RehearsalEditWalkStage,
    PaneTools: RehearsalEditWalkTools,
    PaneSheets: null,
  },
};

interface RehearsalEditFormationPhoneProps {
  stepId: number | null;
  pane: PicturePane;
}

export const RehearsalEditFormationPhone: FC<RehearsalEditFormationPhoneProps> = ({
  stepId,
  pane,
}) => {
  const { label, PaneStage, PaneTools, PaneSheets } = PHONE_PANES[pane];
  const walks = useStripWalks();
  const sheets = PaneSheets === null ? null : <PaneSheets />;

  return (
    <>
      <KkRehearsalEditor.Stage label={label}>
        <RehearsalEditStageLayers>
          <PaneStage />
        </RehearsalEditStageLayers>
      </KkRehearsalEditor.Stage>
      <KkRehearsalEditor.PlayRow play={<RehearsalEditPlay />}>
        <RehearsalEditStrip pickedStepId={stepId} walks={walks} density="strip" />
      </KkRehearsalEditor.PlayRow>
      <PaneTools />
      {sheets}
    </>
  );
};
