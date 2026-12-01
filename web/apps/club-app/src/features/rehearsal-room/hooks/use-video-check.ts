import { cutNudgeTextOf } from '@furria/studio/studio-copy';
import { EARLIER_CUT_NUDGES, LATER_CUT_NUDGES } from '@furria/studio/studio-cuts';
import type { StudioVideo } from '@furria/studio/studio-schemas';
import { boundedVideoStartOf } from '@furria/studio/studio-videos';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import {
  VIDEO_CHECKED,
  VIDEO_MOVED,
  VIDEO_NO_STEP,
  videoNudgeLabelOf,
  videoStartTextOf,
  videoStepsTextOf,
  videoTitleOf,
} from '../edit-copy';
import { coveredStepNumbersOf, draftedVideoOf, lineStepsOf } from '../edit-view';
import type { EditorStripVideos } from './use-editor-strip';

const SAME_START_SECONDS = 0.0005;

export interface VideoCheckNudge {
  key: string;
  text: string;
  label: string;
  press: () => void;
}

export interface VideoCheck {
  title: string;
  stepsText: string;
  unsure: boolean;
  draftVideo: StudioVideo;
  startText: string;
  earlier: readonly VideoCheckNudge[];
  later: readonly VideoCheckNudge[];
  strip: EditorStripVideos;
  sound: boolean;
  toggleSound: () => void;
  startHere: () => void;
  fromStart: () => void;
  fits: () => void;
}

const KEEP_PICK = (): void => undefined;

export const useVideoCheck = (video: StudioVideo, onLeave: () => void): VideoCheck => {
  const { studio, playback, practice, edits } = useEditor();
  const clamp = (start: number): number =>
    boundedVideoStartOf(start, video.durationSeconds ?? 0, playback.length);
  const [draft, setDraft] = useState(() => clamp(video.startSeconds ?? playback.player.position()));
  const [sound, setSound] = useState(false);
  const draftVideo = draftedVideoOf(video, { videoId: video.videoId, startSeconds: draft });
  const title = videoTitleOf(video.name, video.filmedAt);
  const nudgeOf = (delta: number): VideoCheckNudge => ({
    key: String(delta),
    text: cutNudgeTextOf(delta),
    label: videoNudgeLabelOf(delta),
    press: () => {
      setDraft((current) => clamp(current + delta));
    },
  });

  return {
    title,
    stepsText:
      videoStepsTextOf(coveredStepNumbersOf(draftVideo, lineStepsOf(studio.steps))) ??
      VIDEO_NO_STEP,
    unsure: video.needsCheck,
    draftVideo,
    startText: videoStartTextOf(draft),
    earlier: EARLIER_CUT_NUDGES.map(nudgeOf),
    later: LATER_CUT_NUDGES.map(nudgeOf),
    strip: {
      selectedVideoId: video.videoId,
      draft: { videoId: video.videoId, startSeconds: draft },
      onTap: KEEP_PICK,
    },
    sound,
    toggleSound: () => {
      setSound((on) => !on);
    },
    startHere: () => {
      setDraft(clamp(playback.player.position()));
    },
    fromStart: () => {
      practice.seekTo(Math.max(0, draft));
      if (!practice.playing) {
        practice.toggle();
      }
    },
    fits: () => {
      const moved =
        video.startSeconds === null || Math.abs(draft - video.startSeconds) > SAME_START_SECONDS;
      edits.change(
        { kind: 'videoStart', videoId: video.videoId, startSeconds: draft },
        moved ? VIDEO_MOVED : VIDEO_CHECKED,
        title,
      );
      onLeave();
    },
  };
};
