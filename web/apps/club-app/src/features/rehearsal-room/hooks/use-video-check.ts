import { cutNudgeTextOf } from '@furria/studio/studio-copy';
import { EARLIER_CUT_NUDGES, LATER_CUT_NUDGES } from '@furria/studio/studio-cuts';
import type { StudioVideo } from '@furria/studio/studio-schemas';
import { boundedVideoStartOf } from '@furria/studio/studio-videos';
import type { KkRehearsalEditorTone } from '@furria/ui/KkRehearsalEditor';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import {
  placedVideoMetaOf,
  VIDEO_CHECKED,
  VIDEO_MOVED,
  VIDEO_PLACE_TEXT,
  videoNudgeLabelOf,
  videoStartTextOf,
  videoStepsTextOf,
  videoTitleOf,
} from '../edit-copy';
import { coveredStepNumbersOf, draftedVideoOf, lineStepsOf, videoPlaceStateOf } from '../edit-view';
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
  fact: string;
  factTone: KkRehearsalEditorTone;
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
  const { full, studio, playback, practice, edits } = useEditor();
  const clamp = (start: number): number =>
    boundedVideoStartOf(start, video.durationSeconds ?? 0, playback.length);
  const [draft, setDraft] = useState(() => clamp(video.startSeconds ?? playback.player.position()));
  const [sound, setSound] = useState(false);
  const draftVideo = draftedVideoOf(video, { videoId: video.videoId, startSeconds: draft });
  const title = videoTitleOf(video.name, video.filmedAt);
  const place = videoPlaceStateOf(video, full.songs.length > 0, false);
  const stepsText = videoStepsTextOf(coveredStepNumbersOf(draftVideo, lineStepsOf(studio.steps)));
  const fact =
    place === 'placed' ? placedVideoMetaOf(stepsText, video.needsCheck) : VIDEO_PLACE_TEXT[place];
  const factTone = place === 'placed' && !video.needsCheck ? 'quiet' : 'gold';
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
    fact,
    factTone,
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
