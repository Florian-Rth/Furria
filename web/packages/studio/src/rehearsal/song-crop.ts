import type { MusicSegment } from '../models/music-timeline';
import { musicSegmentsOf } from '../models/music-timeline';
import { STEP_BORDER_TOLERANCE_SECONDS } from '../models/step-borders';
import type { CutSpan } from '../models/studio-cuts';
import type { Studio, StudioSong, StudioStep } from '../models/studio-schemas';

export interface SongPlace {
  timelineStart: number;
  timelineEnd: number;
  sourceStart: number;
}

export interface StepSpanOnTimeline {
  stepId: number;
  startSeconds: number | null;
  endSeconds: number | null;
}

export interface CroppedStep {
  stepId: number;
  startSeconds: number | null;
  endSeconds: number | null;
}

export interface SongCrop<TStudio extends Studio> {
  song: StudioSong;
  segment: MusicSegment;
  steps: CroppedStep[];
  studio: TStudio;
}

const TOLERANCE = STEP_BORDER_TOLERANCE_SECONDS;

const startsIn = (place: SongPlace, seconds: number): boolean =>
  seconds >= place.timelineStart - TOLERANCE && seconds < place.timelineEnd - TOLERANCE;

const endsIn = (place: SongPlace, seconds: number): boolean =>
  seconds > place.timelineStart + TOLERANCE && seconds <= place.timelineEnd + TOLERANCE;

const inFileOf = (place: SongPlace, seconds: number): number =>
  place.sourceStart + (seconds - place.timelineStart);

export const croppedStepsOf = (
  place: SongPlace,
  steps: readonly StepSpanOnTimeline[],
): CroppedStep[] =>
  steps.flatMap(({ stepId, startSeconds, endSeconds }) => {
    if (startSeconds === null || endSeconds === null) {
      return [];
    }

    const start = startsIn(place, startSeconds) ? inFileOf(place, startSeconds) : null;
    const end = endsIn(place, endSeconds) ? inFileOf(place, endSeconds) : null;

    return start === null && end === null ? [] : [{ stepId, startSeconds: start, endSeconds: end }];
  });

const startIsLost = (seconds: number | null, cut: CutSpan): boolean =>
  seconds !== null &&
  (seconds < cut.startSeconds - TOLERANCE || seconds >= cut.endSeconds - TOLERANCE);

const endIsLost = (seconds: number | null, cut: CutSpan): boolean =>
  seconds !== null &&
  (seconds > cut.endSeconds + TOLERANCE || seconds <= cut.startSeconds + TOLERANCE);

export const stepsLosingMusicOf = (steps: readonly CroppedStep[], cut: CutSpan): number[] =>
  steps
    .filter((step) => startIsLost(step.startSeconds, cut) || endIsLost(step.endSeconds, cut))
    .map((step) => step.stepId);

const wholeFileStepOf = (step: StudioStep, cropped: CroppedStep, length: number): StudioStep => ({
  ...step,
  startSeconds: cropped.startSeconds ?? 0,
  endSeconds: cropped.endSeconds ?? length,
  placement: 'onTimeline',
  endPlacement: 'onTimeline',
});

export const songCropOf = <TStudio extends Studio>(
  studio: TStudio,
  songId: number,
): SongCrop<TStudio> | null => {
  const song = studio.songs.find((candidate) => candidate.songId === songId);
  const segment = musicSegmentsOf(studio).find((candidate) => candidate.songId === songId);
  const length = song?.durationSeconds ?? null;
  if (song === undefined || segment === undefined || length === null) {
    return null;
  }

  const steps = croppedStepsOf(segment, studio.steps);
  const wholeFileSteps = steps.flatMap((cropped) => {
    const step = studio.steps.find((candidate) => candidate.stepId === cropped.stepId);

    return step === undefined ? [] : [wholeFileStepOf(step, cropped, length)];
  });

  return {
    song,
    segment,
    steps,
    studio: {
      ...studio,
      music: { ...studio.music, lengthSeconds: length },
      songs: [{ ...song, position: 0, startSeconds: 0, endSeconds: length }],
      steps: wholeFileSteps,
      parts: [],
      videos: [],
    },
  };
};
