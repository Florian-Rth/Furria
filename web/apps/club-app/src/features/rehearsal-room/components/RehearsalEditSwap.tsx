import type { FC } from 'react';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useStepSwap } from '../hooks/use-step-swap';
import { RehearsalEditBackToLine } from './RehearsalEditBackToLine';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditSwapTools } from './RehearsalEditSwapTools';

interface RehearsalEditSwapProps {
  stepId: number;
  onLeave: () => void;
}

export const RehearsalEditSwap: FC<RehearsalEditSwapProps> = ({ stepId, onLeave }) => {
  const swap = useStepSwap(stepId, onLeave);
  const picture = useEditPicture(null);

  if (swap === null) {
    return <RehearsalEditBackToLine />;
  }

  return (
    <RehearsalEditFrame
      picture={<RehearsalEditPicture picture={picture} />}
      mini={<RehearsalEditMini picture={picture} />}
      strip={<RehearsalEditStrip pickedStepId={stepId} />}
      tools={<RehearsalEditSwapTools swap={swap} />}
    />
  );
};
