import type { CentreTarget } from '@furria/studio/centre-targets';
import type { MusicSegment, TimedStudioStep, TimelineRange } from '@furria/studio/music-timeline';
import {
  isStepOnTimeline,
  musicSegmentsOf,
  segmentKeyOf,
  timelineSecondsOf,
} from '@furria/studio/music-timeline';
import { croppedStepsOf } from '@furria/studio/song-crop';
import { STEP_BORDER_TOLERANCE_SECONDS } from '@furria/studio/step-borders';
import { unnamedStepNameOf } from '@furria/studio/step-names';
import type { LooseStep, ReturnSlot, StepReturn } from '@furria/studio/step-return';
import { looseStepsOf, stepReturnOf } from '@furria/studio/step-return';
import { songTitleOf, uploadMetaOf } from '@furria/studio/studio-copy';
import type { Studio, StudioSong, StudioStep, StudioVideo } from '@furria/studio/studio-schemas';
import { TIMELINE_LANE } from '@furria/studio/studio-timeline-layers';
import type { CountCell } from '@furria/studio/studio-timing';
import { videoCoversStep } from '@furria/studio/studio-videos';
import type {
  TimelineBlock,
  TimelineRegion,
  TimelineStep,
  TimelineWalk,
} from '@furria/studio/timeline-types';
import {
  alsoHoldsOf,
  beatTextOf,
  FILE_ANALYSING,
  looseNamesOf,
  looseTitleOf,
  NO_MATCH,
  newSongsTitleOf,
  REPLACING,
  songMetaTextOf,
  uploadStateTextOf,
  VIDEO_ALIGNING,
  VIDEO_UPLOAD_RESUME,
  videoFailedTextOf,
  videoPreparingTextOf,
  videoTitleOf,
  videoUploadTextOf,
} from './edit-copy';
import type { WaitingSong } from './hooks/use-crop-route';
import type { SongFileRow } from './hooks/use-song-files';
import type { ActiveReplacement, ReplacementView } from './hooks/use-song-replacement';

export interface ChainSong {
  song: StudioSong;
  segment: MusicSegment;
  number: number;
  name: string;
  meta: string;
}

export const NAME_MAX_LENGTH = 80;

const STEP_ID_PARAM_PATTERN = /^-?[1-9]\d*$/;

export const stepIdOfParam = (raw: string | undefined): number | null =>
  raw !== undefined && STEP_ID_PARAM_PATTERN.test(raw) ? Number(raw) : null;

const SONG_TARGET_PREFIX = 'song:';

export const songStepCountOf = (studio: Studio, segment: MusicSegment): number =>
  croppedStepsOf(segment, studio.steps).filter((step) => step.startSeconds !== null).length;

export const chainSongsOf = (studio: Studio): ChainSong[] =>
  musicSegmentsOf(studio).flatMap((segment, index) => {
    const song = studio.songs.find((candidate) => candidate.songId === segment.songId);

    return song === undefined
      ? []
      : [
          {
            song,
            segment,
            number: index + 1,
            name: songTitleOf(song),
            meta: songMetaTextOf(
              segment.timelineEnd - segment.timelineStart,
              songStepCountOf(studio, segment),
            ),
          },
        ];
  });

export const chainSongAt = (chain: readonly ChainSong[], seconds: number): ChainSong | null =>
  chain.find(
    (chainSong, index) =>
      seconds >= chainSong.segment.timelineStart &&
      (seconds < chainSong.segment.timelineEnd ||
        (index === chain.length - 1 && seconds <= chainSong.segment.timelineEnd)),
  ) ?? null;

export const songRegionsOf = (
  songs: readonly ChainSong[],
  selectedSongId: number | null,
): TimelineRegion[] =>
  songs.map((chainSong) => ({
    key: segmentKeyOf(chainSong.segment),
    range: { start: chainSong.segment.timelineStart, end: chainSong.segment.timelineEnd },
    number: chainSong.number,
    name: chainSong.name,
    meta: chainSong.meta,
    selected: chainSong.song.songId === selectedSongId,
  }));

export const songTargetsOf = (songs: readonly ChainSong[]): CentreTarget[] =>
  songs.map((chainSong) => ({
    key: `${SONG_TARGET_PREFIX}${chainSong.song.songId}`,
    seconds: chainSong.segment.timelineStart,
    until: chainSong.segment.timelineEnd,
    lane: TIMELINE_LANE.wave,
  }));

export const songIdOfTarget = (key: string): number | null => {
  if (!key.startsWith(SONG_TARGET_PREFIX)) {
    return null;
  }

  const songId = Number(key.slice(SONG_TARGET_PREFIX.length));

  return Number.isInteger(songId) ? songId : null;
};

const isPlaced = (
  video: StudioVideo,
): video is StudioVideo & { startSeconds: number; durationSeconds: number } =>
  video.placement === 'onTimeline' && video.startSeconds !== null && video.durationSeconds !== null;

export const isCheckableVideo = (video: StudioVideo): boolean =>
  video.state === 'ready' && video.durationSeconds !== null;

export type VideoPlaceState =
  | 'placed'
  | 'processing'
  | 'failed'
  | 'noMusic'
  | 'cutAway'
  | 'musicMissing'
  | 'aligning'
  | 'notFound';

export const videoPlaceStateOf = (
  video: StudioVideo,
  hasMusic: boolean,
  aligning: boolean,
): VideoPlaceState => {
  if (video.state === 'processing') {
    return 'processing';
  }
  if (video.state === 'failed') {
    return 'failed';
  }
  if (isPlaced(video)) {
    return 'placed';
  }
  if (!hasMusic) {
    return 'noMusic';
  }
  if (video.placement === 'cutAway' || video.placement === 'musicMissing') {
    return video.placement;
  }

  return aligning ? 'aligning' : 'notFound';
};

export const videoListOrderOf = (videos: readonly StudioVideo[]): StudioVideo[] => [
  ...videos.filter(isPlaced).toSorted((left, right) => left.startSeconds - right.startSeconds),
  ...videos.filter((video) => !isPlaced(video)),
];

export interface VideoDraft {
  videoId: number;
  startSeconds: number;
}

export const draftedVideoOf = (video: StudioVideo, draft: VideoDraft | null): StudioVideo =>
  draft === null || draft.videoId !== video.videoId
    ? video
    : { ...video, startSeconds: draft.startSeconds, placement: 'onTimeline' };

export const videoBlocksOf = (
  videos: readonly StudioVideo[],
  selectedVideoId: number | null,
  draft: VideoDraft | null,
  pick: (videoId: number) => void,
): TimelineBlock[] =>
  videos
    .map((video) => draftedVideoOf(video, draft))
    .filter(isPlaced)
    .sort(
      (left, right) =>
        Number(left.videoId === selectedVideoId) - Number(right.videoId === selectedVideoId),
    )
    .map((video) => {
      const title = videoTitleOf(video.name, video.filmedAt);

      return {
        key: String(video.videoId),
        range: { start: video.startSeconds, end: video.startSeconds + video.durationSeconds },
        title,
        selected: video.videoId === selectedVideoId,
        label: title,
        onPress: () => {
          pick(video.videoId);
        },
      };
    });

const VIDEO_TARGET_PREFIX = 'video:';

export const videoTargetsOf = (
  videos: readonly StudioVideo[],
  draft: VideoDraft | null,
): CentreTarget[] =>
  videos
    .map((video) => draftedVideoOf(video, draft))
    .filter(isPlaced)
    .map((video) => ({
      key: `${VIDEO_TARGET_PREFIX}${video.videoId}`,
      seconds: video.startSeconds,
      until: video.startSeconds + video.durationSeconds,
      lane: TIMELINE_LANE.videos,
    }));

export const videoIdOfTarget = (key: string): number | null => {
  if (!key.startsWith(VIDEO_TARGET_PREFIX)) {
    return null;
  }

  const videoId = Number(key.slice(VIDEO_TARGET_PREFIX.length));

  return Number.isInteger(videoId) ? videoId : null;
};

const WALK_TARGET_PREFIX = 'walk:';

export const walkTargetsOf = (walks: readonly TimelineWalk[]): CentreTarget[] =>
  walks.map((walk) => ({
    key: `${WALK_TARGET_PREFIX}${walk.key}`,
    seconds: walk.range.start,
    until: walk.range.end,
    lane: TIMELINE_LANE.steps,
  }));

export const walkOfTarget = (key: string, walks: readonly TimelineWalk[]): TimelineWalk | null =>
  key.startsWith(WALK_TARGET_PREFIX)
    ? (walks.find((walk) => walk.key === key.slice(WALK_TARGET_PREFIX.length)) ?? null)
    : null;

export const coveredStepNumbersOf = (
  video: StudioVideo,
  steps: readonly TimedStudioStep[],
): number[] =>
  steps.flatMap((step, index) =>
    videoCoversStep(video, { start: step.startSeconds, end: step.endSeconds }) ? [index + 1] : [],
  );

export const stepRangesOf = (steps: readonly TimedStudioStep[]): TimelineRange[] =>
  steps.map((step) => ({ start: step.startSeconds, end: step.endSeconds }));

export interface UploadsCaption {
  title: string;
  fact: string;
  line: string;
  failed: boolean;
}

const isWaitingFor = (rows: readonly SongFileRow[]): boolean => rows.some((row) => row.waiting);

const RESUMABLE_FAILURE = 'interrupted';

export const isResumableRow = (row: SongFileRow): boolean => row.failure === RESUMABLE_FAILURE;

export const uploadsCaptionOf = (rows: readonly SongFileRow[]): UploadsCaption | null => {
  if (rows.length === 0) {
    return null;
  }

  const failedRow = rows.find((row) => row.failure !== null) ?? null;
  const share = rows.reduce((sum, row) => sum + row.share, 0) / rows.length;
  const [single] = rows;
  const name = rows.length === 1 && single !== undefined ? `${single.name} · ` : '';

  const title = newSongsTitleOf(rows.length);
  const meta = uploadStateTextOf(
    uploadMetaOf(failedRow?.share ?? share, failedRow?.failure ?? null, 'song'),
    failedRow === null && isWaitingFor(rows),
  );
  const fact = `${name}${meta}`;

  return { title, fact, line: `${title} · ${fact}`, failed: failedRow !== null };
};

export interface UploadsChip {
  text: string;
  share: number;
  failed: boolean;
  resumable: boolean;
}

export const uploadsChipOf = (rows: readonly SongFileRow[]): UploadsChip | null => {
  if (rows.length === 0) {
    return null;
  }

  const failedRow = rows.find((row) => row.failure !== null) ?? null;
  const share = rows.reduce((sum, row) => sum + row.share, 0) / rows.length;

  return {
    text: videoUploadTextOf(
      rows.length,
      uploadStateTextOf(
        uploadMetaOf(failedRow?.share ?? share, failedRow?.failure ?? null, 'video'),
        failedRow === null && isWaitingFor(rows),
      ),
      failedRow !== null,
    ),
    share,
    failed: failedRow !== null,
    resumable: rows.some(isResumableRow),
  };
};

export type VideoIntakeStage = 'uploading' | 'preparing' | 'aligning' | 'placed' | 'failed';

export type VideoIntakeProgress = number | 'unknown' | null;

export interface VideoIntakeChip {
  stage: VideoIntakeStage;
  text: string;
  progress: VideoIntakeProgress;
  failed: boolean;
  resumable: boolean;
  videoIds: readonly number[];
}

export interface VideoIntake {
  rows: readonly SongFileRow[];
  addingMediaIds: readonly number[];
  videos: readonly StudioVideo[];
  sentMediaIds: readonly number[];
  dismissedIds: readonly number[];
  aligningId: number | null;
  placed: string | null;
}

const uploadingChipOf = (rows: readonly SongFileRow[]): VideoIntakeChip[] => {
  const chip = uploadsChipOf(rows);

  return chip === null
    ? []
    : [
        {
          stage: 'uploading',
          text: chip.resumable ? `${chip.text} · ${VIDEO_UPLOAD_RESUME}` : chip.text,
          progress: chip.failed ? null : chip.share,
          failed: chip.failed,
          resumable: chip.resumable,
          videoIds: [],
        },
      ];
};

const preparingChipOf = (
  addingMediaIds: readonly number[],
  videos: readonly StudioVideo[],
): VideoIntakeChip[] => {
  const unseen = addingMediaIds.filter(
    (mediaItemId) => !videos.some((video) => video.mediaItemId === mediaItemId),
  );
  const count = unseen.length + videos.filter((video) => video.state === 'processing').length;

  return count === 0
    ? []
    : [
        {
          stage: 'preparing',
          text: videoPreparingTextOf(count),
          progress: 'unknown',
          failed: false,
          resumable: false,
          videoIds: [],
        },
      ];
};

const aligningChipOf = (
  videos: readonly StudioVideo[],
  aligningId: number | null,
): VideoIntakeChip[] =>
  videos.some((video) => video.videoId === aligningId && video.state === 'ready')
    ? [
        {
          stage: 'aligning',
          text: VIDEO_ALIGNING,
          progress: 'unknown',
          failed: false,
          resumable: false,
          videoIds: [],
        },
      ]
    : [];

const placedChipOf = (placed: string | null): VideoIntakeChip[] =>
  placed === null
    ? []
    : [
        {
          stage: 'placed',
          text: placed,
          progress: null,
          failed: false,
          resumable: false,
          videoIds: [],
        },
      ];

const failedChipOf = (
  videos: readonly StudioVideo[],
  sentMediaIds: readonly number[],
  dismissedIds: readonly number[],
): VideoIntakeChip[] => {
  const videoIds = videos
    .filter(
      (video) =>
        video.state === 'failed' &&
        sentMediaIds.includes(video.mediaItemId) &&
        !dismissedIds.includes(video.videoId),
    )
    .map((video) => video.videoId);

  return videoIds.length === 0
    ? []
    : [
        {
          stage: 'failed',
          text: videoFailedTextOf(videoIds.length),
          progress: null,
          failed: true,
          resumable: false,
          videoIds,
        },
      ];
};

export const videoIntakeChipsOf = ({
  rows,
  addingMediaIds,
  videos,
  sentMediaIds,
  dismissedIds,
  aligningId,
  placed,
}: VideoIntake): VideoIntakeChip[] => [
  ...uploadingChipOf(rows),
  ...preparingChipOf(addingMediaIds, videos),
  ...aligningChipOf(videos, aligningId),
  ...placedChipOf(placed),
  ...failedChipOf(videos, sentMediaIds, dismissedIds),
];

export const replacementFactOf = (view: ReplacementView): string => {
  switch (view.kind) {
    case 'uploading':
      return uploadMetaOf(view.share, view.failure, 'song');
    case 'analysing':
      return FILE_ANALYSING;
    case 'asking':
      return alsoHoldsOf(view.neighbourNumbers);
    case 'noMatch':
      return NO_MATCH;
    case 'applying':
      return REPLACING;
    case 'failed':
      return view.message;
  }
};

export const lineStepsOf = (steps: readonly StudioStep[]): TimedStudioStep[] =>
  steps.filter(isStepOnTimeline);

export const checkedRowsOf = (
  rows: readonly TimelineStep[],
  steps: readonly StudioStep[],
): TimelineStep[] => {
  const flagged = new Map(steps.map((step) => [step.stepId, step]));

  return rows.map((row) => {
    const step = flagged.get(row.key);

    return {
      ...row,
      checkStart: step?.startNeedsCheck === true,
      checkEnd: step?.endNeedsCheck === true,
    };
  });
};

export interface DraftSpan {
  key: number;
  number: number;
  range: TimelineRange;
}

export const draftRowsOf = (
  rows: readonly TimelineStep[],
  spans: readonly DraftSpan[],
): TimelineStep[] =>
  [
    ...rows,
    ...spans.map(
      (span): TimelineStep => ({
        key: span.key,
        number: span.number,
        name: unnamedStepNameOf(span.number),
        range: span.range,
        movement: false,
        video: false,
      }),
    ),
  ].sort((left, right) => (left.range?.start ?? 0) - (right.range?.start ?? 0));

export interface LooseChip {
  key: string;
  seconds: number;
  steps: readonly LooseStep[];
  plan: StepReturn | null;
}

const LOOSE_PLACE_STEPS_PER_SECOND = 100;
const LOOSE_CHIP_PX = 96;

const widenedPlaceOf = (plan: StepReturn, chain: readonly ChainSong[]): number | null => {
  const [first] = plan.widen;
  const chainSong = chain.find((candidate) => candidate.song.songId === first?.songId);
  if (first === undefined || chainSong === undefined) {
    return null;
  }

  return first.settings.endSeconds > chainSong.song.endSeconds + STEP_BORDER_TOLERANCE_SECONDS
    ? chainSong.segment.timelineEnd
    : chainSong.segment.timelineStart;
};

const isKept = (slot: ReturnSlot): slot is Extract<ReturnSlot, { kind: 'kept' }> =>
  slot.kind === 'kept';

const addedPlaceOf = (plan: StepReturn, chain: readonly ChainSong[]): number | null => {
  const order = plan.order ?? [];
  const index = order.findIndex((slot) => slot.kind === 'added');
  if (index < 0) {
    return null;
  }

  const previous = order.slice(0, index).findLast(isKept);
  const chainSong = chain.find((candidate) => candidate.song.songId === previous?.songId);

  return chainSong?.segment.timelineEnd ?? 0;
};

const loosePlaceOf = (
  step: LooseStep,
  plan: StepReturn | null,
  chain: readonly ChainSong[],
): number => {
  const segments = chain.map((chainSong) => chainSong.segment);
  const planned = plan === null ? null : (widenedPlaceOf(plan, chain) ?? addedPlaceOf(plan, chain));

  return (
    planned ??
    timelineSecondsOf(segments, step.start) ??
    timelineSecondsOf(segments, step.end) ??
    segments.at(-1)?.timelineEnd ??
    0
  );
};

const byFilePlace = (left: LooseStep, right: LooseStep): number =>
  left.start.sourceMediaItemId - right.start.sourceMediaItemId ||
  left.start.seconds - right.start.seconds ||
  left.stepId - right.stepId;

export const looseChipsOf = (studio: Studio, chain: readonly ChainSong[]): LooseChip[] => {
  const groups = new Map<number, { seconds: number; steps: LooseStep[] }>();
  for (const step of looseStepsOf(studio.steps)) {
    const seconds = loosePlaceOf(step, stepReturnOf(studio.songs, [step]), chain);
    const place = Math.round(seconds * LOOSE_PLACE_STEPS_PER_SECOND);
    const group = groups.get(place);
    if (group === undefined) {
      groups.set(place, { seconds, steps: [step] });
    } else {
      group.steps.push(step);
    }
  }

  return [...groups.entries()]
    .sort(([left], [right]) => left - right)
    .map(([place, group]) => ({
      key: `loose-${place}`,
      seconds: group.seconds,
      steps: group.steps.sort(byFilePlace),
      plan: stepReturnOf(studio.songs, group.steps),
    }));
};

export interface LooseCaption {
  title: string;
  names: string | null;
  canBringBack: boolean;
}

export const looseCaptionOf = (chip: LooseChip): LooseCaption => ({
  title: looseTitleOf(chip.steps.length),
  names: looseNamesOf(chip.steps.flatMap((step) => (step.name === '' ? [] : [step.name]))),
  canBringBack: chip.plan !== null,
});

export const looseRangeOf = (
  seconds: number,
  pxPerSecond: number,
  length: number,
): TimelineRange => {
  const width = pxPerSecond <= 0 ? length : Math.min(length, LOOSE_CHIP_PX / pxPerSecond);
  const start = Math.min(Math.max(0, seconds - width / 2), Math.max(0, length - width));

  return { start, end: start + width };
};

const LOOSE_TARGET_PREFIX = 'loose:';

export const looseTargetsOf = (
  chips: readonly LooseChip[],
  pxPerSecond: number,
  length: number,
): CentreTarget[] =>
  chips.map((chip) => {
    const range = looseRangeOf(chip.seconds, pxPerSecond, length);

    return {
      key: `${LOOSE_TARGET_PREFIX}${chip.key}`,
      seconds: range.start,
      until: range.end,
      lane: TIMELINE_LANE.steps,
    };
  });

export const looseKeyOfTarget = (key: string): string | null =>
  key.startsWith(LOOSE_TARGET_PREFIX) ? key.slice(LOOSE_TARGET_PREFIX.length) : null;

export const looseSameFileLengthOf = ({ start, end }: LooseStep): number | null =>
  start.sourceMediaItemId === end.sourceMediaItemId && end.seconds > start.seconds
    ? end.seconds - start.seconds
    : null;

export type EditorTools =
  | { kind: 'waiting'; waiting: WaitingSong }
  | { kind: 'replace'; active: ActiveReplacement }
  | { kind: 'uploads'; caption: UploadsCaption }
  | { kind: 'loose'; caption: LooseCaption }
  | { kind: 'video'; video: StudioVideo }
  | { kind: 'song'; selected: ChainSong }
  | { kind: 'end'; empty: boolean }
  | { kind: 'step'; step: TimedStudioStep }
  | { kind: 'line' };

export interface EditorToolsInput {
  waiting: WaitingSong | null;
  replacing: ActiveReplacement | null;
  uploads: UploadsCaption | null;
  loose: LooseCaption | null;
  video: StudioVideo | null;
  selected: ChainSong | null;
  atEnd: boolean;
  empty: boolean;
  step: StudioStep | null;
}

export const editorToolsOf = ({
  waiting,
  replacing,
  uploads,
  loose,
  video,
  selected,
  atEnd,
  empty,
  step,
}: EditorToolsInput): EditorTools => {
  if (waiting !== null) {
    return { kind: 'waiting', waiting };
  }
  if (replacing !== null) {
    return { kind: 'replace', active: replacing };
  }
  if (uploads !== null) {
    return { kind: 'uploads', caption: uploads };
  }
  if (loose !== null) {
    return { kind: 'loose', caption: loose };
  }
  if (video !== null) {
    return { kind: 'video', video };
  }
  if (selected !== null) {
    return { kind: 'song', selected };
  }
  if (atEnd || empty) {
    return { kind: 'end', empty };
  }

  return step !== null && isStepOnTimeline(step) ? { kind: 'step', step } : { kind: 'line' };
};

export const stepsBeforeOf = (steps: readonly TimedStudioStep[], seconds: number): number =>
  steps.filter((step) => step.startSeconds < seconds).length;

export const lineBeatOf = (cells: readonly CountCell[], index: number): string | null => {
  const cell = cells[index];

  return cell === undefined ? null : beatTextOf(cell.eight + 1, cell.count);
};
