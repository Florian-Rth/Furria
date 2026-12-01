import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { AS_DETECTED, TEMPO_DOUBLE, TEMPO_HALF } from '../edit-copy';
import type { BeatMenu } from '../hooks/use-song-beat';

interface RehearsalEditBeatMenuRowsProps {
  menu: BeatMenu;
}

export const RehearsalEditBeatMenuRows: FC<RehearsalEditBeatMenuRowsProps> = ({ menu }) => {
  const half =
    menu.half === null ? null : (
      <KkRehearsalPractice.MenuRow label={TEMPO_HALF} icon="subtract" onSelect={menu.half} />
    );
  const double =
    menu.double === null ? null : (
      <KkRehearsalPractice.MenuRow label={TEMPO_DOUBLE} icon="add" onSelect={menu.double} />
    );
  const detected =
    menu.detected === null ? null : (
      <KkRehearsalPractice.MenuRow label={AS_DETECTED} icon="replay" onSelect={menu.detected} />
    );

  return (
    <>
      {half}
      {double}
      {detected}
    </>
  );
};
