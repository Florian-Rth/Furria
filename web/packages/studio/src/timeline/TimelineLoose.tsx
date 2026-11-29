import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineRange } from '../models/music-timeline';
import { TimelineStrip } from './internal/layout/TimelineStrip';
import { useTimeline } from './internal/logic/timeline-context';
import { shareOf } from './timeline-geometry';

export interface TimelineLooseChip {
  key: string;
  range: TimelineRange;
  text: string;
  selected: boolean;
}

interface TimelineLooseProps {
  chips: readonly TimelineLooseChip[];
}

export const TimelineLoose: FC<TimelineLooseProps> = ({ chips }) => {
  const { length } = useTimeline();
  const shown = chips.map((chip) => (
    <KkTimeline.Loose
      key={chip.key}
      from={shareOf(chip.range.start, length)}
      to={shareOf(chip.range.end, length)}
      text={chip.text}
      selected={chip.selected}
    />
  ));

  return <TimelineStrip>{shown}</TimelineStrip>;
};
