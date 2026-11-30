import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { FormationContext } from '../formation-context';
import { useFormationMode } from '../hooks/use-formation-mode';
import type { PicturePane } from '../hooks/use-rehearsal-editor';
import { RehearsalEditBackToLine } from './RehearsalEditBackToLine';
import { RehearsalEditFormationPhone } from './RehearsalEditFormationPhone';
import { RehearsalEditFormationWide } from './RehearsalEditFormationWide';

interface RehearsalEditFormationProps {
  stepId: number | null;
  pane: PicturePane;
  onLeave: () => void;
}

export const RehearsalEditFormation: FC<RehearsalEditFormationProps> = ({
  stepId,
  pane,
  onLeave,
}) => {
  const { wide } = useEditor();
  const formation = useFormationMode(stepId, onLeave);

  if (formation === null) {
    return <RehearsalEditBackToLine />;
  }

  const shown = wide ? (
    <RehearsalEditFormationWide stepId={stepId} pane={pane} />
  ) : (
    <RehearsalEditFormationPhone stepId={stepId} pane={pane} />
  );

  return <FormationContext value={formation}>{shown}</FormationContext>;
};
