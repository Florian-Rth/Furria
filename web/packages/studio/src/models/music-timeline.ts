import type { MusicAnchor, Studio, StudioPart, StudioSong, StudioStep } from './studio-schemas';

const SECONDS_PER_MINUTE = 60;
const COUNTS_PER_EIGHT = 8;
export const EDGE_TOLERANCE_SECONDS = 1e-6;
export const BEAT_ROUNDING_SECONDS = 0.01;

export interface BeatSection {
  sourceStart: number;
  sourceEnd: number;
  firstBeatSeconds: number;
  tempoBpm: number;
}

export interface MusicSegment {
  songId: number | null;
  mediaItemId: number;
  audioUrl: string;
  peaksUrl: string;
  audible: boolean;
  sourceStart: number;
  sourceEnd: number;
  timelineStart: number;
  timelineEnd: number;
  beats: BeatSection[];
}

export type MusicCut = Pick<
  MusicSegment,
  'mediaItemId' | 'sourceStart' | 'sourceEnd' | 'timelineStart' | 'timelineEnd'
>;

export type BeatCut = Pick<MusicSegment, 'sourceStart' | 'sourceEnd' | 'timelineStart' | 'beats'>;

export type SongBeats = Pick<
  StudioSong,
  'startSeconds' | 'endSeconds' | 'firstBeatSeconds' | 'tempoBpm'
>;

export interface BeatGrid {
  firstBeatSeconds: number;
  beatSeconds: number;
}

export type { MusicAnchor } from './studio-schemas';

export interface TimelineRange {
  start: number;
  end: number;
}

export interface CountMark {
  seconds: number;
  count: number;
}

type SegmentCut = Omit<MusicSegment, 'timelineStart' | 'timelineEnd'>;

interface SourceCut {
  sourceStart: number;
  sourceEnd: number;
}

type PlacedCut<TCut extends SourceCut> = TCut & { timelineStart: number; timelineEnd: number };

export const placeCuts = <TCut extends SourceCut>(cuts: readonly TCut[]): PlacedCut<TCut>[] => {
  let timelineStart = 0;

  return cuts.map((cut) => {
    const timelineEnd = timelineStart + (cut.sourceEnd - cut.sourceStart);
    const placed = { ...cut, timelineStart, timelineEnd };
    timelineStart = timelineEnd;

    return placed;
  });
};

export const beatSectionsOf = (song: SongBeats): BeatSection[] =>
  song.firstBeatSeconds === null ||
  song.tempoBpm === null ||
  song.tempoBpm <= 0 ||
  song.endSeconds <= song.startSeconds
    ? []
    : [
        {
          sourceStart: song.startSeconds,
          sourceEnd: song.endSeconds,
          firstBeatSeconds: song.firstBeatSeconds,
          tempoBpm: song.tempoBpm,
        },
      ];

const songCutOf = (song: StudioSong): SegmentCut => ({
  songId: song.songId,
  mediaItemId: song.mediaItemId,
  audioUrl: song.urls.normalised,
  peaksUrl: song.urls.peaks,
  audible: song.state === 'ready',
  sourceStart: song.startSeconds,
  sourceEnd: song.endSeconds,
  beats: beatSectionsOf(song),
});

export const musicSegmentsOf = (studio: Studio): MusicSegment[] =>
  placeCuts<SegmentCut>(
    [...studio.songs].sort((left, right) => left.position - right.position).map(songCutOf),
  );

export const canPractise = (studio: Studio | null): boolean =>
  studio !== null && musicSegmentsOf(studio).some((segment) => segment.audible);

export const musicLengthOf = (segments: readonly MusicSegment[]): number =>
  segments.at(-1)?.timelineEnd ?? 0;

export const segmentKeyOf = (segment: MusicSegment): string =>
  segment.songId === null
    ? `${segment.mediaItemId}@${segment.sourceStart}`
    : `song-${segment.songId}`;

export const segmentAt = (
  segments: readonly MusicSegment[],
  seconds: number,
): MusicSegment | null =>
  segments.find((segment) => seconds >= segment.timelineStart && seconds < segment.timelineEnd) ??
  null;

const startsIn = (segment: MusicCut, anchor: MusicAnchor): boolean =>
  segment.mediaItemId === anchor.sourceMediaItemId &&
  anchor.seconds >= segment.sourceStart - EDGE_TOLERANCE_SECONDS;

export const timelineSecondsOf = (
  segments: readonly MusicCut[],
  anchor: MusicAnchor,
): number | null => {
  const segment =
    segments.find(
      (candidate) => startsIn(candidate, anchor) && anchor.seconds < candidate.sourceEnd,
    ) ??
    segments.findLast(
      (candidate) =>
        startsIn(candidate, anchor) &&
        anchor.seconds <= candidate.sourceEnd + EDGE_TOLERANCE_SECONDS,
    );

  return segment === undefined
    ? null
    : segment.timelineStart + Math.max(0, anchor.seconds - segment.sourceStart);
};

const gridOf = (section: BeatSection): BeatGrid => ({
  firstBeatSeconds: section.firstBeatSeconds,
  beatSeconds: SECONDS_PER_MINUTE / section.tempoBpm,
});

export const beatGridAt = (segment: MusicSegment, sourceSeconds: number): BeatGrid | null => {
  const at = sourceSeconds + BEAT_ROUNDING_SECONDS;
  const section = segment.beats.find(
    (candidate) => at >= candidate.sourceStart && at < candidate.sourceEnd,
  );

  return section === undefined ? null : gridOf(section);
};

const SNAP_REACH_SECONDS = 1;

export const nearestBeatOf = (beats: readonly number[], seconds: number): number => {
  let nearest = seconds;
  let gap = SNAP_REACH_SECONDS;
  for (const beat of beats) {
    const distance = Math.abs(beat - seconds);
    if (distance <= gap) {
      gap = distance;
      nearest = beat;
    }
  }

  return nearest;
};

export interface SongBeatGrid {
  firstBeatSeconds: number | null;
  tempoBpm: number | null;
}

export const barOneAtOf = (grid: SongBeatGrid, sourceSeconds: number): number | null => {
  const { firstBeatSeconds: first, tempoBpm } = grid;
  if (first === null || tempoBpm === null || tempoBpm <= 0) {
    return null;
  }
  const beat = SECONDS_PER_MINUTE / tempoBpm;
  const one = first + Math.round((sourceSeconds - first) / beat) * beat;
  if (one < -EDGE_TOLERANCE_SECONDS) {
    return null;
  }
  const eight = beat * COUNTS_PER_EIGHT;
  const earliest = Math.min(first, one);
  const barOne = one - Math.floor((one - earliest) / eight + EDGE_TOLERANCE_SECONDS) * eight;

  return Math.abs(barOne - first) < EDGE_TOLERANCE_SECONDS ? null : Math.max(barOne, 0);
};

export type CountStep = -1 | 1;

const SLOWEST_BPM = 40;
const FASTEST_BPM = 300;
const SAME_TEMPO_BPM = 0.01;

const beatSecondsOfTempo = (tempoBpm: number): number => SECONDS_PER_MINUTE / tempoBpm;

const playableTempoOf = (tempoBpm: number, current: number): number | null =>
  tempoBpm < SLOWEST_BPM || tempoBpm > FASTEST_BPM || Math.abs(tempoBpm - current) < SAME_TEMPO_BPM
    ? null
    : tempoBpm;

export const barOneShiftedOf = (grid: SongBeatGrid, step: CountStep): number | null => {
  const { firstBeatSeconds: first, tempoBpm } = grid;
  if (first === null || tempoBpm === null || tempoBpm <= 0) {
    return null;
  }
  const beat = beatSecondsOfTempo(tempoBpm);
  const shifted = first + step * beat;

  return shifted < 0 ? shifted + beat * COUNTS_PER_EIGHT : shifted;
};

export const tempoThroughOf = (grid: SongBeatGrid, laterOneSeconds: number): number | null => {
  const { firstBeatSeconds: first, tempoBpm } = grid;
  if (first === null || tempoBpm === null || tempoBpm <= 0) {
    return null;
  }
  const span = laterOneSeconds - first;
  const eights = Math.round(span / (beatSecondsOfTempo(tempoBpm) * COUNTS_PER_EIGHT));
  if (eights < 1) {
    return null;
  }

  return playableTempoOf((SECONDS_PER_MINUTE * COUNTS_PER_EIGHT * eights) / span, tempoBpm);
};

export const tempoScaledOf = (grid: SongBeatGrid, factor: number): number | null =>
  grid.tempoBpm === null || grid.tempoBpm <= 0
    ? null
    : playableTempoOf(grid.tempoBpm * factor, grid.tempoBpm);

export const countOfBeat = (beatIndex: number): number =>
  (((beatIndex % COUNTS_PER_EIGHT) + COUNTS_PER_EIGHT) % COUNTS_PER_EIGHT) + 1;

const firstBeatIndexOf = (segment: BeatCut, section: BeatSection): number => {
  const { firstBeatSeconds: firstBeat, beatSeconds: beat } = gridOf(section);
  const start = Math.max(segment.sourceStart, section.sourceStart);

  return Math.ceil((start - firstBeat) / beat - EDGE_TOLERANCE_SECONDS);
};

const beatSecondsInSection = (segment: BeatCut, section: BeatSection): number[] => {
  const { firstBeatSeconds: firstBeat, beatSeconds: beat } = gridOf(section);
  const end = Math.min(segment.sourceEnd, section.sourceEnd);
  const beats: number[] = [];

  for (
    let index = firstBeatIndexOf(segment, section);
    firstBeat + index * beat < end - EDGE_TOLERANCE_SECONDS;
    index += 1
  ) {
    beats.push(segment.timelineStart + (firstBeat + index * beat - segment.sourceStart));
  }

  return beats;
};

export const beatSecondsOf = (segments: readonly BeatCut[]): number[] =>
  segments.flatMap((segment) =>
    segment.beats.flatMap((section) => beatSecondsInSection(segment, section)),
  );

const countMarksInSection = (segment: BeatCut, section: BeatSection): CountMark[] => {
  const { firstBeatSeconds: firstBeat, beatSeconds: beat } = gridOf(section);
  const end = Math.min(segment.sourceEnd, section.sourceEnd);
  const firstIndex = Math.max(0, firstBeatIndexOf(segment, section));
  const marks: CountMark[] = [];

  for (
    let index = firstIndex;
    firstBeat + index * beat < end - EDGE_TOLERANCE_SECONDS;
    index += 1
  ) {
    marks.push({
      seconds: segment.timelineStart + (firstBeat + index * beat - segment.sourceStart),
      count: countOfBeat(index),
    });
  }

  return marks;
};

export const countMarksOf = (segments: readonly BeatCut[]): CountMark[] =>
  segments.flatMap((segment) =>
    segment.beats.flatMap((section) => countMarksInSection(segment, section)),
  );

export interface TimedStudioStep extends StudioStep {
  startSeconds: number;
  endSeconds: number;
}

export const isStepOnTimeline = (step: StudioStep): step is TimedStudioStep =>
  step.startSeconds !== null && step.endSeconds !== null && step.endSeconds > step.startSeconds;

export const stepRangeOf = (step: StudioStep): TimelineRange | null =>
  isStepOnTimeline(step) ? { start: step.startSeconds, end: step.endSeconds } : null;

export const partOfStep = (parts: readonly StudioPart[], stepId: number): StudioPart | null =>
  parts.find((part) => part.stepIds.includes(stepId)) ?? null;

export const partRangeOf = (
  part: StudioPart,
  steps: readonly StudioStep[],
): TimelineRange | null => {
  const ranges = steps
    .filter((step) => part.stepIds.includes(step.stepId))
    .map(stepRangeOf)
    .filter((range) => range !== null);

  if (ranges.length === 0) {
    return null;
  }

  return {
    start: Math.min(...ranges.map((range) => range.start)),
    end: Math.max(...ranges.map((range) => range.end)),
  };
};
