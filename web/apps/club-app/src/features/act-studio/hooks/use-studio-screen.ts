import { canPractise, musicSegmentsOf } from '@furria/studio/music-timeline';
import type { StudioTool } from '@furria/studio/studio-copy';
import { workedPathsOf } from '@furria/studio/studio-edits';
import { studioEditorOf } from '@furria/studio/studio-mode';
import type { StudioScreen } from '@furria/studio/studio-screen';
import { useActStudioEdits, useKeptPosition } from '@furria/studio/use-act-studio-edits';
import { useActStudioMode } from '@furria/studio/use-act-studio-mode';
import { usePractice } from '@furria/studio/use-practice';
import { usePracticeVideo } from '@furria/studio/use-practice-video';
import { useStartAtStep } from '@furria/studio/use-start-at-step';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { useStudioPlayback } from '@furria/studio/use-studio-playback';
import type { KkGroupTone } from '@furria/ui/group-tone';
import { useKkLaneWide } from '@furria/ui/KkLaneWide';
import { useAudioPeaks } from '@/features/acts/api';
import type { ActStudio } from '@/features/acts/schemas';
import type { CastPerson } from '@/features/running-order/schemas';
import { actUploadPortOf } from '../act-upload-port';
import type { VideoMutations } from '../api';
import { useSongMutations, useVideoMutations } from '../api';
import { useStepSetupRoute } from './use-step-setup-route';
import { useStudioDeveloping } from './use-studio-developing';
import { useStudioDocument } from './use-studio-document';
import { useStudioMusicRoute } from './use-studio-music-route';
import { useVideoAutoAlign } from './use-video-auto-align';
import { useVisitHistory } from './use-visit-history';

export interface StudioScreenContext {
  startEditing: boolean;
  toggleEditing?: () => void;
  startTool?: StudioTool;
  stageEditor?: boolean;
  tone?: KkGroupTone | null;
  startStepId?: number | null;
}

const aligningOf =
  ({ align, autoAlign }: VideoMutations) =>
  (videoId: number): boolean =>
    [align, autoAlign].some((mutation) => mutation.isPending && mutation.variables === videoId);

export const useStudioScreen = (
  actId: number,
  source: ActStudio,
  viewerId: number | null,
  canEdit: boolean,
  cast: readonly CastPerson[],
  {
    startEditing,
    toggleEditing,
    startTool,
    stageEditor = false,
    tone = null,
    startStepId = null,
  }: StudioScreenContext,
): StudioScreen => {
  const wide = useKkLaneWide();
  const ownMode = useActStudioMode(canEdit, {
    silent: !canPractise(source),
    editing: startEditing,
    stageOnly: stageEditor,
    tool: startTool ?? null,
  });
  const mode = toggleEditing === undefined ? ownMode : { ...ownMode, toggle: toggleEditing };
  const music = useSongMutations(actId);
  const work = useStudioDocument(actId, source);
  const videos = useVideoMutations(actId);
  useVideoAutoAlign(source, canEdit, videos);
  useStudioDeveloping(actId, source);
  const edits = useActStudioEdits();
  const studio = work.studio;
  const peaksByItem = useAudioPeaks(musicSegmentsOf(studio));
  const base = useStudioPlayback(studio, viewerId, peaksByItem);
  const playback: StudioPlayback = {
    ...base,
    paths: workedPathsOf(base.paths, edits.value),
  };
  useKeptPosition(base.player, edits.keep);
  const practice = usePractice(playback);
  const video = usePracticeVideo(studio, playback);
  useStartAtStep(playback, startStepId);
  const uploads = {
    songs: actUploadPortOf(actId, music.add.mutateAsync),
    videos: actUploadPortOf(actId, videos.add.mutateAsync),
  };
  const history = useVisitHistory(actId);
  const openMusic = useStudioMusicRoute(actId);
  const openStepSetup = useStepSetupRoute(actId);

  return {
    tone,
    mode,
    editor: studioEditorOf(stageEditor, mode.editing, wide),
    songs: {
      remove: async (songId) => {
        await music.remove.mutateAsync(songId);
      },
      split: async (split) => {
        await music.split.mutateAsync(split);
      },
      splitting: music.split.isPending,
    },
    cast,
    document: work,
    videos: {
      align: videos.align.mutateAsync,
      aligning: aligningOf(videos),
      remove: videos.remove.mutate,
      prefer: videos.prefer.mutate,
    },
    uploads,
    history,
    openMusic,
    openStepSetup,
    edits,
    studio,
    playback,
    practice,
    video,
  };
};
