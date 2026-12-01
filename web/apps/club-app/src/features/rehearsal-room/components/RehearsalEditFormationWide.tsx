import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { FORMATION_PICTURE_LABEL, WALK_PICTURE_LABEL, WAY_PICTURE_LABEL } from '../edit-copy';
import { useEditPicture } from '../hooks/use-edit-picture';
import type { PicturePane } from '../hooks/use-rehearsal-editor';
import { useStripWalks } from '../hooks/use-strip-walks';
import { RehearsalEditFormationPanel } from './RehearsalEditFormationPanel';
import { RehearsalEditFormationStage } from './RehearsalEditFormationStage';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditStageLayers } from './RehearsalEditStageLayers';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditWalkStage } from './RehearsalEditWalkStage';
import { RehearsalEditWalkTools } from './RehearsalEditWalkTools';
import { RehearsalEditWayStage } from './RehearsalEditWayStage';
import { RehearsalEditWayTools } from './RehearsalEditWayTools';

interface WidePane {
  label: string;
  PaneStage: FC;
  PaneTools: FC;
}

const WIDE_PANES: Record<PicturePane, WidePane> = {
  formation: {
    label: FORMATION_PICTURE_LABEL,
    PaneStage: RehearsalEditFormationStage,
    PaneTools: RehearsalEditFormationPanel,
  },
  way: {
    label: WAY_PICTURE_LABEL,
    PaneStage: RehearsalEditWayStage,
    PaneTools: RehearsalEditWayTools,
  },
  walk: {
    label: WALK_PICTURE_LABEL,
    PaneStage: RehearsalEditWalkStage,
    PaneTools: RehearsalEditWalkTools,
  },
};

interface RehearsalEditFormationWideProps {
  stepId: number | null;
  pane: PicturePane;
}

export const RehearsalEditFormationWide: FC<RehearsalEditFormationWideProps> = ({
  stepId,
  pane,
}) => {
  const picture = useEditPicture(null);
  const { label, PaneStage, PaneTools } = WIDE_PANES[pane];
  const walks = useStripWalks();

  return (
    <RehearsalEditFrame
      picture={
        <KkRehearsalEditor.Picture label={label}>
          <RehearsalEditStageLayers>
            <PaneStage />
          </RehearsalEditStageLayers>
        </KkRehearsalEditor.Picture>
      }
      mini={<RehearsalEditMini picture={picture} swappable={false} />}
      strip={<RehearsalEditStrip pickedStepId={stepId} walks={walks} density="track" />}
      tools={<PaneTools />}
    />
  );
};
