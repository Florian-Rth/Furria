import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { FormationContext } from '../formation-context';
import { useFormationMode } from '../hooks/use-formation-mode';
import type { RehearsalLink } from '../rehearsal-links';
import { RehearsalEditCopySheet } from './RehearsalEditCopySheet';
import { RehearsalEditFormationPicture } from './RehearsalEditFormationPicture';
import { RehearsalEditFormationTools } from './RehearsalEditFormationTools';
import { RehearsalEditShapesSheet } from './RehearsalEditShapesSheet';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditFormationProps {
  stepId: number | null;
  editor: RehearsalLink | null;
  onLeave: () => void;
}

export const RehearsalEditFormation: FC<RehearsalEditFormationProps> = ({
  stepId,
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

  return (
    <FormationContext value={formation}>
      <RehearsalEditFormationPicture />
      <RehearsalEditStrip songs={null} songList={null} pickedStepId={stepId} density="strip" />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditFormationTools />
      <RehearsalEditShapesSheet />
      <RehearsalEditCopySheet />
    </FormationContext>
  );
};
