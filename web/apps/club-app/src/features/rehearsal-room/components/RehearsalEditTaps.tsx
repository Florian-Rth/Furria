import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { useStepTaps } from '../hooks/use-step-taps';
import type { RehearsalLink } from '../rehearsal-links';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditTapTools } from './RehearsalEditTapTools';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditTapsProps {
  from: number | null;
  editor: RehearsalLink | null;
  onLeave: () => void;
}

export const RehearsalEditTaps: FC<RehearsalEditTapsProps> = ({ from, editor, onLeave }) => {
  const { practice } = useEditor();
  const taps = useStepTaps(from, onLeave);

  if (taps === null) {
    return editor === null ? null : (
      <Navigate to={editor.to} params={editor.params} search={editor.search} replace />
    );
  }

  return (
    <>
      <RehearsalEditPicture />
      <RehearsalEditStrip songs={null} songList={null} draft={taps.draft} />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditTapTools taps={taps} />
    </>
  );
};
