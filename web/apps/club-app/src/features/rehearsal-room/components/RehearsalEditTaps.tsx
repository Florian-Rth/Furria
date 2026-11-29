import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useStepTaps } from '../hooks/use-step-taps';
import type { RehearsalLink } from '../rehearsal-links';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditTapTools } from './RehearsalEditTapTools';

interface RehearsalEditTapsProps {
  from: number | null;
  editor: RehearsalLink | null;
  onLeave: () => void;
}

export const RehearsalEditTaps: FC<RehearsalEditTapsProps> = ({ from, editor, onLeave }) => {
  const taps = useStepTaps(from, onLeave);
  const picture = useEditPicture(null);

  if (taps === null) {
    return editor === null ? null : (
      <Navigate to={editor.to} params={editor.params} search={editor.search} replace />
    );
  }

  return (
    <RehearsalEditFrame
      picture={<RehearsalEditPicture picture={picture} />}
      mini={<RehearsalEditMini picture={picture} />}
      strip={<RehearsalEditStrip songs={null} songList={null} draft={taps.draft} />}
      tools={<RehearsalEditTapTools taps={taps} />}
    />
  );
};
