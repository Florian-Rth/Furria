import { RehearsalCountsLive } from '@furria/studio/RehearsalCountsLive';
import type { Practice } from '@furria/studio/use-practice';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { LINE_EYEBROW, lineLabelOf, totalTextOf } from '../practice-copy';
import { practicePlaceOf } from '../practice-line';

interface RehearsalPracticeLineProps {
  playback: StudioPlayback;
  practice: Practice;
}

export const RehearsalPracticeLine: FC<RehearsalPracticeLineProps> = ({ playback, practice }) => {
  const place = practicePlaceOf(playback, practice.step);

  if (place === null) {
    return (
      <KkRehearsalPractice.Line label={practice.stepName}>
        <KkRehearsalPractice.Gap text={practice.stepName} />
      </KkRehearsalPractice.Line>
    );
  }

  const label = lineLabelOf(place.number, place.total);
  const number = String(place.number);
  const total = totalTextOf(place.total);

  return (
    <KkRehearsalPractice.Line label={label}>
      <KkRehearsalPractice.Place eyebrow={LINE_EYEBROW} number={number} total={total} />
      <RehearsalCountsLive player={playback.player} counts={place.counts} />
    </KkRehearsalPractice.Line>
  );
};
