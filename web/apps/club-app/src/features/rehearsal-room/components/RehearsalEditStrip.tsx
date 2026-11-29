import type { TimelineRange } from '@furria/studio/music-timeline';
import { StudioTimeline } from '@furria/studio/StudioTimeline';
import type { TimelineSongList } from '@furria/studio/studio-timeline-layers';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { EDITOR_TIMELINE_LABEL } from '../edit-copy';
import type { EditorStripSongs } from '../hooks/use-editor-strip';
import { useEditorStrip } from '../hooks/use-editor-strip';

interface RehearsalEditStripProps {
  songs: EditorStripSongs | null;
  cutAway: readonly TimelineRange[];
  songList: TimelineSongList | null;
}

export const RehearsalEditStrip: FC<RehearsalEditStripProps> = ({ songs, cutAway, songList }) => {
  const { playback, practice, tone } = useEditor();
  const strip = useEditorStrip(songs);
  const parts = strip.rows.parts.length === 0 ? null : { parts: strip.rows.parts, tone };
  const wave = {
    segments: playback.segments,
    peaks: playback.peaksByItem,
    counts: playback.countMarks,
    cuts: true,
    regions: strip.regions,
    cutAway,
  };
  const steps = { steps: strip.rows.steps, activeKey: practice.step?.stepId ?? null };
  const videos = strip.videos.length === 0 ? null : { blocks: strip.videos };

  return (
    <KkRehearsalPractice.Strip>
      <StudioTimeline
        label={EDITOR_TIMELINE_LABEL}
        density="track"
        length={playback.length}
        centre={strip.centre}
        parts={parts}
        wave={wave}
        steps={steps}
        videos={videos}
        songList={songList}
        ruler
        playheadTag
      />
    </KkRehearsalPractice.Strip>
  );
};
