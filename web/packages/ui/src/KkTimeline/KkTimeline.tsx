import { KkTimelineHalf } from './internal/layout/KkTimelineHalf';
import { KkTimelineRoot } from './internal/layout/KkTimelineRoot';
import { KkTimelineRow } from './internal/layout/KkTimelineRow';
import { KkTimelineStrip } from './internal/layout/KkTimelineStrip';
import { KkTimelineBlock } from './internal/ui/KkTimelineBlock';
import { KkTimelineCounts } from './internal/ui/KkTimelineCounts';
import { KkTimelineCuts } from './internal/ui/KkTimelineCuts';
import { KkTimelineFlash } from './internal/ui/KkTimelineFlash';
import { KkTimelineLaneKeys } from './internal/ui/KkTimelineLaneKeys';
import { KkTimelineLoose } from './internal/ui/KkTimelineLoose';
import { KkTimelineOpenStep } from './internal/ui/KkTimelineOpenStep';
import { KkTimelineParts } from './internal/ui/KkTimelineParts';
import { KkTimelinePlayed } from './internal/ui/KkTimelinePlayed';
import { KkTimelinePlayheadTag } from './internal/ui/KkTimelinePlayheadTag';
import { KkTimelineRegion } from './internal/ui/KkTimelineRegion';
import { KkTimelineRuler } from './internal/ui/KkTimelineRuler';
import { KkTimelineSteps } from './internal/ui/KkTimelineSteps';
import { KkTimelineTicks } from './internal/ui/KkTimelineTicks';
import { KkTimelineTrim } from './internal/ui/KkTimelineTrim';
import { KkTimelineWalks } from './internal/ui/KkTimelineWalks';
import { KkTimelineWalkTicks } from './internal/ui/KkTimelineWalkTicks';
import { KkTimelineWave } from './internal/ui/KkTimelineWave';

export type { KkTimelineHalfSide } from './internal/layout/KkTimelineHalf';
export type { KkTimelineHandlers, KkTimelineWork } from './internal/layout/KkTimelineRoot';
export type { KkTimelineRowPlace } from './internal/layout/KkTimelineRow';
export type {
  KkTimelineDensity,
  KkTimelineLaneKind,
  KkTimelineLaneLabels,
  KkTimelineRowKind,
  KkTimelineRows,
  KkTimelineSpan,
} from './internal/timeline-paint';
export type { KkTimelineCountTick } from './internal/ui/KkTimelineCounts';
export type { KkTimelineLaneAction } from './internal/ui/KkTimelineLaneKeys';
export type { KkTimelinePart } from './internal/ui/KkTimelinePartBand';
export type { KkTimelineTick } from './internal/ui/KkTimelineRuler';
export type { KkTimelineStepBlock } from './internal/ui/KkTimelineStep';
export type { KkTimelineTickMark } from './internal/ui/KkTimelineTick';
export type { KkTimelineWalkBand } from './internal/ui/KkTimelineWalk';
export type { KkTimelinePan } from './internal/use-sticky-name';

export const KkTimeline = Object.assign(KkTimelineRoot, {
  LaneKeys: KkTimelineLaneKeys,
  Strip: KkTimelineStrip,
  Row: KkTimelineRow,
  Block: KkTimelineBlock,
  Half: KkTimelineHalf,
  Ruler: KkTimelineRuler,
  Parts: KkTimelineParts,
  Region: KkTimelineRegion,
  Wave: KkTimelineWave,
  Counts: KkTimelineCounts,
  Cuts: KkTimelineCuts,
  Played: KkTimelinePlayed,
  PlayheadTag: KkTimelinePlayheadTag,
  Steps: KkTimelineSteps,
  Ticks: KkTimelineTicks,
  Walks: KkTimelineWalks,
  WalkTicks: KkTimelineWalkTicks,
  Trim: KkTimelineTrim,
  OpenStep: KkTimelineOpenStep,
  Flash: KkTimelineFlash,
  Loose: KkTimelineLoose,
});
