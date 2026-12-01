import { musicLengthOf, musicSegmentsOf } from '../models/music-timeline';
import type {
  Studio,
  StudioSong,
  StudioSpot,
  StudioStep,
  StudioVideo,
} from '../models/studio-schemas';
import type { DocumentStep, StudioDocument } from './studio-document';
import { idsOf, itemOf } from './studio-document';

const NO_CHOREOGRAPHY_VERSION = 0;

export const documentOf = (studio: Studio): StudioDocument => ({
  songOrder: [...studio.songs]
    .sort((left, right) => left.position - right.position)
    .map((song) => song.songId),
  songs: Object.fromEntries(
    studio.songs.map((song) => [
      song.songId,
      {
        mediaItemId: song.mediaItemId,
        startSeconds: song.startSeconds,
        endSeconds: song.endSeconds,
        firstBeatSeconds: song.firstBeatSeconds,
        tempoBpm: song.tempoBpm,
      },
    ]),
  ),
  steps: Object.fromEntries(
    studio.steps.map((step) => [
      step.stepId,
      {
        startSeconds: step.startSeconds,
        endSeconds: step.endSeconds,
        name: step.name,
        startNeedsCheck: step.startNeedsCheck,
        endNeedsCheck: step.endNeedsCheck,
      },
    ]),
  ),
  spotOrder: [...studio.spots]
    .sort((left, right) => left.number - right.number)
    .map((spot) => spot.spotId),
  spots: Object.fromEntries(studio.spots.map((spot) => [spot.spotId, { person: spot.person }])),
  tracks: Object.fromEntries(
    (studio.choreography?.tracks ?? []).map((track) => [track.spotId, [...track.keyframes]]),
  ),
  videos: Object.fromEntries(
    studio.videos.map((video) => [
      video.videoId,
      {
        name: video.name,
        startSeconds: video.startSeconds,
        needsCheck: video.needsCheck,
      },
    ]),
  ),
});

export interface TimedStep {
  stepId: number;
  startSeconds: number;
  endSeconds: number;
}

export const timelineStepsOf = (document: StudioDocument): TimedStep[] =>
  idsOf(document.steps)
    .flatMap((stepId) => {
      const step = itemOf(document.steps, stepId);
      const start = step?.startSeconds ?? null;
      const end = step?.endSeconds ?? null;

      return start === null || end === null
        ? []
        : [{ stepId, startSeconds: start, endSeconds: end }];
    })
    .sort((left, right) => left.startSeconds - right.startSeconds || left.stepId - right.stepId);

const songsOf = (base: Studio, document: StudioDocument): StudioSong[] =>
  base.songs.flatMap((song) => {
    const settings = itemOf(document.songs, song.songId);
    const position = document.songOrder.indexOf(song.songId);

    return settings === null ? [] : [{ ...song, ...settings, position }];
  });

const MUSIC_END_TOLERANCE_SECONDS = 0.01;

const isOnTheTimeline = (step: DocumentStep): boolean =>
  step.startSeconds !== null && step.endSeconds !== null;

type StepDetails = Pick<DocumentStep, 'name' | 'startNeedsCheck' | 'endNeedsCheck'>;

const UNKNOWN_STEP_DETAILS: StepDetails = {
  name: '',
  startNeedsCheck: false,
  endNeedsCheck: false,
};

const detailsOf = (step: DocumentStep | null): StepDetails =>
  step === null
    ? UNKNOWN_STEP_DETAILS
    : { name: step.name, startNeedsCheck: step.startNeedsCheck, endNeedsCheck: step.endNeedsCheck };

type StepAnchors = Pick<StudioStep, 'startAnchor' | 'endAnchor'>;

const NO_ANCHORS: StepAnchors = { startAnchor: null, endAnchor: null };

const anchorsOf = (base: Studio, stepId: number): StepAnchors => {
  const known = base.steps.find((candidate) => candidate.stepId === stepId);

  return known === undefined
    ? NO_ANCHORS
    : { startAnchor: known.startAnchor, endAnchor: known.endAnchor };
};

const placedStepOf = (
  { stepId, startSeconds, endSeconds }: TimedStep,
  details: StepDetails,
  anchors: StepAnchors,
): StudioStep => ({
  stepId,
  ...details,
  ...anchors,
  startSeconds,
  endSeconds,
  placement: 'onTimeline',
  endPlacement: 'onTimeline',
});

const beyondTheMusicOf = (
  { stepId, startSeconds }: TimedStep,
  details: StepDetails,
  anchors: StepAnchors,
  lengthSeconds: number,
): StudioStep => ({
  stepId,
  ...details,
  ...anchors,
  startSeconds: null,
  endSeconds: null,
  placement: startSeconds < lengthSeconds ? 'onTimeline' : 'cutAway',
  endPlacement: 'cutAway',
});

const unplacedStepOf = (known: StudioStep, step: DocumentStep): StudioStep => ({
  ...known,
  ...detailsOf(step),
  startSeconds: null,
  endSeconds: null,
});

const stepsOf = (base: Studio, document: StudioDocument, lengthSeconds: number): StudioStep[] => {
  const timeline = timelineStepsOf(document).map((timed) => {
    const details = detailsOf(itemOf(document.steps, timed.stepId));
    const anchors = anchorsOf(base, timed.stepId);

    return timed.endSeconds > lengthSeconds + MUSIC_END_TOLERANCE_SECONDS
      ? beyondTheMusicOf(timed, details, anchors, lengthSeconds)
      : placedStepOf(timed, details, anchors);
  });
  const unplaced = base.steps.flatMap((known) => {
    const step = itemOf(document.steps, known.stepId);

    return step === null || isOnTheTimeline(step) ? [] : [unplacedStepOf(known, step)];
  });

  return [
    ...timeline.filter((step) => step.startSeconds !== null),
    ...timeline.filter((step) => step.startSeconds === null),
    ...unplaced,
  ];
};

const spotsOf = (document: StudioDocument): StudioSpot[] =>
  document.spotOrder.flatMap((spotId, index) => {
    const spot = itemOf(document.spots, spotId);

    return spot === null ? [] : [{ spotId, number: index + 1, person: spot.person }];
  });

const choreographyOf = (base: Studio, document: StudioDocument): Studio['choreography'] => {
  const tracks = document.spotOrder.flatMap((spotId) => {
    const keyframes = itemOf(document.tracks, spotId);

    return keyframes === null ? [] : [{ spotId, keyframes: [...keyframes] }];
  });

  return base.choreography === null && tracks.length === 0
    ? null
    : { version: base.choreography?.version ?? NO_CHOREOGRAPHY_VERSION, tracks };
};

const videosOf = (base: Studio, document: StudioDocument): StudioVideo[] =>
  base.videos.flatMap((video) => {
    const edited = itemOf(document.videos, video.videoId);
    if (edited === null) {
      return [];
    }

    const moved = edited.startSeconds !== null && edited.startSeconds !== video.startSeconds;

    return [{ ...video, ...edited, placement: moved ? 'onTimeline' : video.placement }];
  });

export const studioOf = <TStudio extends Studio>(
  base: TStudio,
  document: StudioDocument,
): TStudio => {
  const songs = songsOf(base, document);
  const lengthSeconds = musicLengthOf(musicSegmentsOf({ ...base, songs }));

  return {
    ...base,
    music: { ...base.music, lengthSeconds },
    songs,
    steps: stepsOf(base, document, lengthSeconds),
    spots: spotsOf(document),
    videos: videosOf(base, document),
    choreography: choreographyOf(base, document),
  };
};
