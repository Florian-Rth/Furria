import type { FC } from 'react';
import { useEditPicture } from '../hooks/use-edit-picture';
import { useStepTaps } from '../hooks/use-step-taps';
import { RehearsalEditBackToLine } from './RehearsalEditBackToLine';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditMini } from './RehearsalEditMini';
import { RehearsalEditPicture } from './RehearsalEditPicture';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalEditTapTools } from './RehearsalEditTapTools';

interface RehearsalEditTapsProps {
  from: number | null;
  onLeave: () => void;
}

export const RehearsalEditTaps: FC<RehearsalEditTapsProps> = ({ from, onLeave }) => {
  const taps = useStepTaps(from, onLeave);
  const picture = useEditPicture(null);

  if (taps === null) {
    return <RehearsalEditBackToLine />;
  }

  return (
    <RehearsalEditFrame
      picture={<RehearsalEditPicture picture={picture} />}
      mini={<RehearsalEditMini picture={picture} />}
      strip={<RehearsalEditStrip draft={taps.draft} />}
      tools={<RehearsalEditTapTools taps={taps} />}
    />
  );
};
