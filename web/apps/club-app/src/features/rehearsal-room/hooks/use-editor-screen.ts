import type { SaveStatus } from '@furria/studio/autosave';
import type { HistoryRecord } from '@furria/studio/edit-history';
import { beatSecondsOf, musicSegmentsOf, nearestBeatOf } from '@furria/studio/music-timeline';
import { lineVideoOf } from '@furria/studio/practice-controls';
import { playerKeyActionsOf } from '@furria/studio/practice-key-actions';
import type { SongCrop } from '@furria/studio/song-crop';
import { songCropOf } from '@furria/studio/song-crop';
import type { StudioChange } from '@furria/studio/studio-changes';
import { useCarriedLine } from '@furria/studio/use-carried-line';
import type { Practice } from '@furria/studio/use-practice';
import { usePractice } from '@furria/studio/use-practice';
import type { PracticeVideo } from '@furria/studio/use-practice-video';
import { usePracticeVideo } from '@furria/studio/use-practice-video';
import { useStartAtStep } from '@furria/studio/use-start-at-step';
import { useStudioKeys } from '@furria/studio/use-studio-keys';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { useStudioPlayback } from '@furria/studio/use-studio-playback';
import type { KkGroupTone } from '@furria/ui/group-tone';
import { useIsWideLandscape } from '@furria/ui/use-is-wide-landscape';
import { useStudioDeveloping } from '@/features/act-studio/hooks/use-studio-developing';
import { useStudioDocument } from '@/features/act-studio/hooks/use-studio-document';
import { useStudioHistoryControls } from '@/features/act-studio/hooks/use-studio-history-controls';
import { useAudioPeaks } from '@/features/acts/api';
import type { ActStudio } from '@/features/acts/schemas';
import type { CastPerson } from '@/features/running-order/schemas';
import type { LooseStepWrites, SongWrites, VideoWrites } from '../api';
import { useLooseStepWrites, useSongWrites, useVideoWrites } from '../api';
import { useCountSnap } from './use-count-snap';
import type { EditorUndo } from './use-editor-undo';
import { useEditorUndo } from './use-editor-undo';
import type { EditorRoutes, EditorSource } from './use-rehearsal-editor';
import type { VideoUploads } from './use-video-uploads';

const NO_HISTORY: readonly HistoryRecord[] = [];

export interface EditorSave {
  status: SaveStatus;
  retry: () => void;
}

export interface EditorEdits {
  change: (change: StudioChange, undoText: string, undoFact?: string) => void;
  newLocalId: () => number;
}

export type CountSnapping = (seconds: number) => number;

const pausingOnCount = (
  practice: Practice,
  playback: StudioPlayback,
  snap: CountSnapping,
): Practice => ({
  ...practice,
  toggle: () => {
    const wasPlaying = playback.player.state().playing;
    practice.toggle();
    if (wasPlaying) {
      practice.seekTo(snap(playback.player.position()));
    }
  },
});

export interface EditorScreen {
  actId: number;
  title: string;
  tone: KkGroupTone | null;
  full: ActStudio;
  crop: SongCrop<ActStudio> | null;
  studio: ActStudio;
  cast: readonly CastPerson[];
  playback: StudioPlayback;
  practice: Practice;
  snap: CountSnapping | null;
  video: PracticeVideo;
  save: EditorSave;
  undo: EditorUndo;
  writes: SongWrites;
  looseWrites: LooseStepWrites;
  videoWrites: VideoWrites;
  uploads: VideoUploads;
  edits: EditorEdits;
  routes: EditorRoutes;
  wide: boolean;
}

export const useEditorScreen = (
  { actId, studio: source, cast, viewerId, startStepId, title, tone }: EditorSource,
  routes: EditorRoutes,
  uploads: VideoUploads,
): EditorScreen => {
  const work = useStudioDocument(actId, source);
  const controls = useStudioHistoryControls(actId);
  const full = work.studio;
  useStudioDeveloping(actId, full);
  const { cropSongId } = routes;
  const crop = cropSongId === null ? null : songCropOf(full, cropSongId);
  const studio = crop?.studio ?? full;
  const peaksByItem = useAudioPeaks(musicSegmentsOf(studio));
  const playback = useStudioPlayback(studio, viewerId, peaksByItem);
  const countSnap = useCountSnap();
  const played = usePractice(playback);
  const snap: CountSnapping | null =
    countSnap.on || routes.beatSongId !== null
      ? (seconds) => nearestBeatOf(beatSecondsOf(playback.segments), seconds)
      : null;
  const practice = snap === null ? played : pausingOnCount(played, playback, snap);
  const video = usePracticeVideo(studio, playback, (seconds) =>
    lineVideoOf(studio.videos, playback.steps, seconds),
  );
  useStartAtStep(playback, startStepId);
  useCarriedLine(playback);
  useStudioKeys(playerKeyActionsOf(practice), true);
  const undo = useEditorUndo(controls.view?.snapshot.history ?? NO_HISTORY, controls.undo);
  const writes = useSongWrites(actId);
  const looseWrites = useLooseStepWrites(actId);
  const videoWrites = useVideoWrites(actId);
  const wide = useIsWideLandscape();

  return {
    actId,
    title,
    tone,
    full,
    crop,
    studio,
    cast,
    playback,
    practice,
    snap,
    video,
    save: { status: controls.status ?? 'saved', retry: controls.retry },
    undo,
    writes,
    looseWrites,
    videoWrites,
    uploads,
    edits: {
      change: (change, undoText, undoFact) => {
        if (work.change(change)) {
          undo.name({ text: undoText, fact: undoFact ?? null });
        }
      },
      newLocalId: work.newLocalId,
    },
    routes,
    wide,
  };
};
