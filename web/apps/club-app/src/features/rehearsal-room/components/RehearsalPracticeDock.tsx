import { PRACTICE_BACK, PRACTICE_FORWARD } from '@furria/studio/practice-copy';
import type { Practice } from '@furria/studio/use-practice';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC, ReactNode } from 'react';
import { DOCK_LABEL, REPEAT_TEXT } from '../practice-copy';

interface RehearsalPracticeDockProps {
  practice: Practice;
  readout?: ReactNode;
}

export const RehearsalPracticeDock: FC<RehearsalPracticeDockProps> = ({
  practice,
  readout = null,
}) => {
  const back = (): void => {
    practice.skip('back');
  };
  const forward = (): void => {
    practice.skip('forward');
  };
  const repeat = (): void => {
    if (practice.step !== null) {
      practice.loopStep(practice.step.stepId);
    }
  };

  return (
    <KkRehearsalPractice.Dock label={DOCK_LABEL}>
      <KkRehearsalPractice.Tempo
        text={practice.rateText}
        label={practice.rateLabel}
        slowed={practice.slowed}
        onPress={practice.slowDown}
      />
      <KkRehearsalPractice.Key
        icon="stepBack"
        label={PRACTICE_BACK}
        disabled={!practice.canStep}
        onPress={back}
      />
      <KkRehearsalPractice.Play
        playing={practice.playing}
        label={practice.playLabel}
        disabled={!practice.canPlay}
        onToggle={practice.toggle}
      />
      <KkRehearsalPractice.Key
        icon="stepNext"
        label={PRACTICE_FORWARD}
        disabled={!practice.canStep}
        onPress={forward}
      />
      <KkRehearsalPractice.Repeat
        text={REPEAT_TEXT}
        label={REPEAT_TEXT}
        pressed={practice.loopKind === 'step'}
        disabled={!practice.canLoop}
        onToggle={repeat}
      />
      {readout}
    </KkRehearsalPractice.Dock>
  );
};
