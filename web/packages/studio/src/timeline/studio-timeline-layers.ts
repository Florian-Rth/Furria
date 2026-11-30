import type { KkGroupTone } from '@furria/ui/group-tone';
import type { ReactNode } from 'react';
import type { CountMark, MusicSegment, TimelineRange } from '../models/music-timeline';
import type { AudioPeaks } from '../models/studio-schemas';
import type { TimelineBlock } from './internal/ui/TimelineBlocks';
import type { TimelinePart } from './internal/ui/TimelineParts';
import type { TimelineRegion } from './internal/ui/TimelineRegions';
import type { TimelineStep } from './internal/ui/TimelineSteps';
import type { TimelineWalk } from './internal/ui/TimelineWalks';

export const TIMELINE_LANE = {
  wave: 'wave',
  steps: 'steps',
  videos: 'videos',
} as const;

export interface TimelinePartsLayer {
  parts: readonly TimelinePart[];
  tone: KkGroupTone | null;
}

export interface TimelineWaveLayer {
  segments: readonly MusicSegment[];
  peaks: ReadonlyMap<number, AudioPeaks>;
  counts?: readonly CountMark[];
  cuts?: boolean;
  regions?: readonly TimelineRegion[];
  cutAway?: readonly TimelineRange[];
}

export interface TimelinePlayheadTag {
  name: string | null;
}

export interface TimelineStepsLayer {
  steps: readonly TimelineStep[];
  activeKey: number | null;
  selectedKey?: number | null;
  walks?: readonly TimelineWalk[];
  selectedWalkKey?: string | null;
  note?: ReactNode;
}

export interface TimelineVideosLayer {
  blocks: readonly TimelineBlock[];
}

export interface TimelineLaneList {
  label: string;
  onOpen: () => void;
}
