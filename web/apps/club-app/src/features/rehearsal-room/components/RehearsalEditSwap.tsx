import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useStepSwap } from '../hooks/use-step-swap';
import type { RehearsalLink } from '../rehearsal-links';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditSwapTools } from './RehearsalEditSwapTools';

interface RehearsalEditSwapProps {
  stepId: number;
  editor: RehearsalLink | null;
  onLeave: () => void;
}

export const RehearsalEditSwap: FC<RehearsalEditSwapProps> = ({ stepId, editor, onLeave }) => {
  const swap = useStepSwap(stepId, onLeave);
  const picture = useEditPicture(null);

  if (swap === null) {
    return editor === null ? null : (
      <Navigate to={editor.to} params={editor.params} search={editor.search} replace />
    );
  }

  return (
    <RehearsalEditFrame
      picture={<RehearsalEditPicture picture={picture} />}
      mini={<RehearsalEditMini picture={picture} />}
      strip={<RehearsalEditStrip songs={null} songList={null} pickedStepId={stepId} />}
      tools={<RehearsalEditSwapTools swap={swap} />}
    />
  );
};
