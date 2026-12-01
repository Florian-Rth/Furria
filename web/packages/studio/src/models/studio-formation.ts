import type { SpotPath, StagePoint, TimedKeyframe } from '@furria/studio/choreography-motion';
import { poseAt } from '@furria/studio/choreography-motion';
import type { MusicAnchor, MusicCut, MusicSegment } from '@furria/studio/music-timeline';
import { timelineSecondsOf } from '@furria/studio/music-timeline';
import { GRID_METRES, KEY_TOLERANCE_SECONDS, snappedToGrid } from '@furria/studio/studio-edits';
import type { Keyframe, StudioStage } from '@furria/studio/studio-schemas';

const SPACING_METRES = 1.5;
const MARGIN_METRES = 1;
const FULL_TURN_DEGREES = 360;

export type FormationPreset = 'line' | 'block' | 'circle';
export type ArrangeAxis = 'across' | 'deep';
export type StageSize = Pick<StudioStage, 'widthMetres' | 'depthMetres'>;

export const onStageOf = (point: StagePoint, stage: StageSize): StagePoint => {
  const half = stage.widthMetres / 2;

  return {
    rightMetres: Math.min(half, Math.max(-half, point.rightMetres)),
    backMetres: Math.min(stage.depthMetres, Math.max(0, point.backMetres)),
  };
};

const gridPointOf = (point: StagePoint, stage: StageSize): StagePoint =>
  onStageOf(
    { rightMetres: snappedToGrid(point.rightMetres), backMetres: snappedToGrid(point.backMetres) },
    stage,
  );

const spreadOf = (count: number, room: number): number[] => {
  const spacing = count < 2 ? 0 : Math.min(SPACING_METRES, room / (count - 1));

  return Array.from({ length: count }, (_, index) => (index - (count - 1) / 2) * spacing);
};

const linePointsOf = (count: number, stage: StageSize): StagePoint[] =>
  spreadOf(count, stage.widthMetres - 2 * MARGIN_METRES).map((right) => ({
    rightMetres: right,
    backMetres: stage.depthMetres / 2,
  }));

const blockPointsOf = (count: number, stage: StageSize): StagePoint[] => {
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  const across = spreadOf(columns, stage.widthMetres - 2 * MARGIN_METRES);
  const deep = spreadOf(rows, stage.depthMetres - 2 * MARGIN_METRES);

  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const inRow = Math.min(columns, count - row * columns);
    const offset = (columns - inRow) / 2;
    const first = across[0] ?? 0;
    const step = (across[1] ?? first) - first;

    return {
      rightMetres: first + (index % columns) * step + offset * step,
      backMetres: stage.depthMetres / 2 + (deep[row] ?? 0),
    };
  });
};

const circlePointsOf = (count: number, stage: StageSize): StagePoint[] => {
  const widest = Math.min(stage.widthMetres, stage.depthMetres) / 2 - MARGIN_METRES;
  const radius = Math.max(GRID_METRES, Math.min(widest, (count * SPACING_METRES) / (2 * Math.PI)));

  return Array.from({ length: count }, (_, index) => {
    const angle = (2 * Math.PI * index) / count;

    return {
      rightMetres: radius * Math.sin(angle),
      backMetres: stage.depthMetres / 2 - radius * Math.cos(angle),
    };
  });
};

export const presetPointsOf = (
  preset: FormationPreset,
  count: number,
  stage: StageSize,
): StagePoint[] => {
  const points =
    preset === 'line'
      ? linePointsOf(count, stage)
      : preset === 'block'
        ? blockPointsOf(count, stage)
        : circlePointsOf(count, stage);

  return points.map((point) => gridPointOf(point, stage));
};

const along = (point: StagePoint, axis: ArrangeAxis): number =>
  axis === 'across' ? point.rightMetres : point.backMetres;

const withAlong = (point: StagePoint, axis: ArrangeAxis, value: number): StagePoint =>
  axis === 'across' ? { ...point, rightMetres: value } : { ...point, backMetres: value };

const mean = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);

export const alignedOf = (
  points: readonly StagePoint[],
  axis: ArrangeAxis,
  stage: StageSize,
): StagePoint[] => {
  const across: ArrangeAxis = axis === 'across' ? 'deep' : 'across';
  const shared = snappedToGrid(mean(points.map((point) => along(point, across))));

  return points.map((point) => onStageOf(withAlong(point, across, shared), stage));
};

interface AxisSpan {
  low: number;
  high: number;
}

const roomOf = (axis: ArrangeAxis, stage: StageSize): AxisSpan =>
  axis === 'across'
    ? { low: MARGIN_METRES - stage.widthMetres / 2, high: stage.widthMetres / 2 - MARGIN_METRES }
    : { low: MARGIN_METRES, high: stage.depthMetres - MARGIN_METRES };

const spacedSpanOf = (span: AxisSpan, count: number, room: AxisSpan): AxisSpan => {
  const wanted = Math.min(room.high - room.low, (count - 1) * SPACING_METRES);
  if (span.high - span.low >= wanted) {
    return span;
  }

  const low = Math.min(
    room.high - wanted,
    Math.max(room.low, (span.low + span.high) / 2 - wanted / 2),
  );

  return { low, high: low + wanted };
};

export const distributedOf = (
  points: readonly StagePoint[],
  axis: ArrangeAxis,
  stage: StageSize,
): StagePoint[] => {
  if (points.length < 2) {
    return [...points];
  }

  const order = points
    .map((point, index) => ({ index, value: along(point, axis) }))
    .sort((left, right) => left.value - right.value || left.index - right.index);
  const { low, high } = spacedSpanOf(
    { low: order[0]?.value ?? 0, high: order.at(-1)?.value ?? 0 },
    points.length,
    roomOf(axis, stage),
  );
  const result = [...points];

  order.forEach(({ index }, rank) => {
    const point = points[index];
    if (point !== undefined) {
      const value = low + ((high - low) * rank) / (points.length - 1);
      result[index] = onStageOf(withAlong(point, axis, value), stage);
    }
  });

  return result;
};

export const mirroredOf = (point: StagePoint): StagePoint => ({
  rightMetres: -point.rightMetres + 0,
  backMetres: point.backMetres,
});

const mirroredFacingOf = (facingDegrees: number | null): number | null =>
  facingDegrees === null ? null : (FULL_TURN_DEGREES - facingDegrees) % FULL_TURN_DEGREES;

const mirroredKeyframeOf = (keyframe: TimedKeyframe): TimedKeyframe => ({
  ...keyframe,
  position: mirroredOf(keyframe.position),
  bend: keyframe.bend === null ? null : mirroredOf(keyframe.bend),
  facingDegrees: mirroredFacingOf(keyframe.facingDegrees),
});

export const mirroredPathsOf = (paths: readonly SpotPath[]): SpotPath[] =>
  paths.map((path) => ({ ...path, keyframes: path.keyframes.map(mirroredKeyframeOf) }));

export const formationAt = (
  paths: readonly SpotPath[],
  seconds: number,
): ReadonlyMap<number, StagePoint> => {
  const points = new Map<number, StagePoint>();
  for (const path of paths) {
    const pose = poseAt(path, seconds);
    if (pose !== null) {
      points.set(path.spotId, pose.position);
    }
  }

  return points;
};

export const anchorAt = (segments: readonly MusicCut[], seconds: number): MusicAnchor | null => {
  const last = segments.at(-1);
  const segment =
    segments.find(
      (candidate) => seconds >= candidate.timelineStart && seconds < candidate.timelineEnd,
    ) ??
    (last !== undefined && Math.abs(seconds - last.timelineEnd) <= KEY_TOLERANCE_SECONDS
      ? last
      : undefined);

  return segment === undefined
    ? null
    : {
        sourceMediaItemId: segment.mediaItemId,
        seconds: segment.sourceStart + (seconds - segment.timelineStart),
      };
};

export const endAnchorAt = (segments: readonly MusicCut[], seconds: number): MusicAnchor | null => {
  const segment = segments.find(
    (candidate) =>
      seconds > candidate.timelineStart + KEY_TOLERANCE_SECONDS &&
      seconds <= candidate.timelineEnd + KEY_TOLERANCE_SECONDS,
  );

  return segment === undefined
    ? anchorAt(segments, seconds)
    : {
        sourceMediaItemId: segment.mediaItemId,
        seconds:
          segment.sourceStart + (Math.min(seconds, segment.timelineEnd) - segment.timelineStart),
      };
};

const turnOf = (degrees: number | null): number | null =>
  degrees === null ? null : ((degrees % FULL_TURN_DEGREES) + FULL_TURN_DEGREES) % FULL_TURN_DEGREES;

const NO_STEP_ENDS: readonly number[] = [];

export const anchoredKeyframesOf = (
  stored: readonly Keyframe[],
  timed: readonly TimedKeyframe[],
  segments: readonly MusicCut[],
  stepEnds: readonly number[] = NO_STEP_ENDS,
): Keyframe[] => {
  const offTimeline = stored.filter((keyframe) => timelineSecondsOf(segments, keyframe) === null);
  const endsAStep = (seconds: number): boolean =>
    stepEnds.some((end) => Math.abs(end - seconds) <= KEY_TOLERANCE_SECONDS);
  const onTimeline = timed.flatMap((keyframe) => {
    const anchor = endsAStep(keyframe.seconds)
      ? endAnchorAt(segments, keyframe.seconds)
      : anchorAt(segments, keyframe.seconds);

    return anchor === null
      ? []
      : [
          {
            ...anchor,
            position: keyframe.position,
            bend: keyframe.bend,
            easing: keyframe.easing,
            facingDegrees: keyframe.facingDegrees,
          },
        ];
  });

  return [...onTimeline, ...offTimeline];
};

export const anchoredTrackOf = (
  stored: readonly Keyframe[],
  timed: readonly TimedKeyframe[],
  segments: readonly MusicSegment[],
  stage: StageSize,
  stepEnds: readonly number[] = NO_STEP_ENDS,
): Keyframe[] =>
  anchoredKeyframesOf(
    stored,
    timed.map((keyframe) => ({
      ...keyframe,
      position: onStageOf(keyframe.position, stage),
      facingDegrees: turnOf(keyframe.facingDegrees),
    })),
    segments,
    stepEnds,
  );
