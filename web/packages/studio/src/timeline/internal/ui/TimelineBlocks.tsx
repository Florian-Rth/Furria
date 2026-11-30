import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineRange } from '../../../models/music-timeline';
import { shareOf } from '../../timeline-geometry';
import { TimelineStrip } from '../layout/TimelineStrip';
import { useTimeline } from '../logic/timeline-context';

export interface TimelineBlock {
  key: string;
  range: TimelineRange;
  title: string;
  selected: boolean;
  label: string;
  onPress: () => void;
}

interface TimelineBlocksProps {
  blocks: readonly TimelineBlock[];
}

export const TimelineBlocks: FC<TimelineBlocksProps> = ({ blocks }) => {
  const { length } = useTimeline();
  const shown = blocks.map((block) => (
    <KkTimeline.Block
      key={block.key}
      start={shareOf(block.range.start, length)}
      end={shareOf(block.range.end, length)}
      title={block.title}
      selected={block.selected}
      label={block.label}
      onPress={block.onPress}
    />
  ));

  return <TimelineStrip>{shown}</TimelineStrip>;
};
