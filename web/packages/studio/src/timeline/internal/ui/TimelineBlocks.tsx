import { KkTimeline } from '@furria/ui/KkTimeline';
import type { FC } from 'react';
import type { TimelineRange } from '../../../models/music-timeline';
import { stackedBlocksOf } from '../../block-rows';
import { hiddenBlocksTitleOf, hiddenVideosLabelOf } from '../../timeline-copy';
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
  onShowAll: () => void;
}

export const TimelineBlocks: FC<TimelineBlocksProps> = ({ blocks, onShowAll }) => {
  const { length } = useTimeline();
  const stacked = stackedBlocksOf(blocks);
  const shown = stacked.shown.map(({ block, row }) => (
    <KkTimeline.Block
      key={block.key}
      start={shareOf(block.range.start, length)}
      end={shareOf(block.range.end, length)}
      row={row}
      rows={stacked.rows}
      title={block.title}
      selected={block.selected}
      label={block.label}
      onPress={block.onPress}
    />
  ));
  const hidden = stacked.hidden.map((cluster) => (
    <KkTimeline.Block
      key={cluster.key}
      start={shareOf(cluster.range.start, length)}
      end={shareOf(cluster.range.end, length)}
      row={cluster.row}
      rows={stacked.rows}
      title={hiddenBlocksTitleOf(cluster.count)}
      selected={false}
      label={hiddenVideosLabelOf(cluster.count)}
      onPress={onShowAll}
    />
  ));

  return (
    <TimelineStrip>
      {shown}
      {hidden}
    </TimelineStrip>
  );
};
