import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { useStepSwap } from '../hooks/use-step-swap';
import type { RehearsalLink } from '../rehearsal-links';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditSwapTools } from './RehearsalEditSwapTools';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditSwapProps {
  stepId: number;
  editor: RehearsalLink | null;
  onLeave: () => void;
}

export const RehearsalEditSwap: FC<RehearsalEditSwapProps> = ({ stepId, editor, onLeave }) => {
  const { practice } = useEditor();
  const swap = useStepSwap(stepId, onLeave);

  if (swap === null) {
    return editor === null ? null : (
      <Navigate to={editor.to} params={editor.params} search={editor.search} replace />
    );
  }

  return (
    <>
      <RehearsalEditPicture />
      <RehearsalEditStrip songs={null} songList={null} pickedStepId={stepId} />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditSwapTools swap={swap} />
    </>
  );
};
