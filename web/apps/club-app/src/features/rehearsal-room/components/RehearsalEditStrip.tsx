import type { TimelineRange } from '@furria/studio/music-timeline';
import { StudioTimeline } from '@furria/studio/StudioTimeline';
import type { TimelineLaneList } from '@furria/studio/studio-timeline-layers';
import { TimelineFlash } from '@furria/studio/TimelineFlash';
import { TimelineLoose } from '@furria/studio/TimelineLoose';
import { TimelineOpenStep } from '@furria/studio/TimelineOpenStep';
import type { TimelineDensity } from '@furria/studio/timeline-geometry';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { EDITOR_TIMELINE_LABEL } from '../edit-copy';
import type {
  EditorStripLoose,
  EditorStripSongs,
  EditorStripVideos,
  EditorStripWalks,
} from '../hooks/use-editor-strip';
import { useEditorStrip } from '../hooks/use-editor-strip';
import type { TapDraft } from '../hooks/use-step-taps';

const NO_CUT_AWAY: readonly TimelineRange[] = [];

interface RehearsalEditStripProps {
  songs?: EditorStripSongs | null;
  cutAway?: readonly TimelineRange[];
  songList?: TimelineLaneList | null;
  videoList?: TimelineLaneList | null;
  draft?: TapDraft | null;
  pickedStepId?: number | null;
  loose?: EditorStripLoose | null;
  videos?: EditorStripVideos | null;
  walks?: EditorStripWalks | null;
  density?: TimelineDensity;
}

export const RehearsalEditStrip: FC<RehearsalEditStripProps> = ({
  songs = null,
  cutAway = NO_CUT_AWAY,
  songList = null,
  videoList = null,
  draft = null,
  pickedStepId = null,
  loose = null,
  videos = null,
  walks = null,
  density = 'track',
}) => {
  const { playback, tone, snap } = useEditor();
  const strip = useEditorStrip(songs, draft, loose, videos, walks);
  const parts = strip.rows.parts.length === 0 ? null : { parts: strip.rows.parts, tone };
  const ruler = density === 'track';
  const wave = {
    segments: playback.segments,
    peaks: playback.peaksByItem,
    counts: snap === null ? undefined : playback.countMarks,
    cuts: true,
    regions: ruler ? strip.regions : undefined,
    cutAway,
  };
  const open = strip.open === null ? null : <TimelineOpenStep seconds={strip.open} />;
  const flash =
    strip.flash === null ? null : (
      <TimelineFlash key={strip.flash.key} seconds={strip.flash.seconds} />
    );
  const steps = {
    steps: strip.steps,
    activeKey: strip.activeKey,
    selectedKey: pickedStepId,
    walks: strip.walks,
    selectedWalkKey: walks?.selectedKey ?? null,
    note: (
      <>
        <TimelineLoose chips={strip.loose} />
        {open}
        {flash}
      </>
    ),
  };
  const videoLane =
    strip.videos.length === 0 && videoList === null ? null : { blocks: strip.videos };
  const tag = ruler ? strip.tag : null;

  return (
    <KkRehearsalPractice.Strip>
      <StudioTimeline
        label={EDITOR_TIMELINE_LABEL}
        density={density}
        length={playback.length}
        centre={strip.centre}
        parts={parts}
        wave={wave}
        steps={steps}
        videos={videoLane}
        songList={songList}
        videoList={videoList}
        playheadTag={tag}
        ruler={ruler}
      />
    </KkRehearsalPractice.Strip>
  );
};
