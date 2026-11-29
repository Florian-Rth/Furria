import type { TimelinePlayheadTag } from '@furria/studio/studio-timeline-layers';
import type { TimelineBlock, TimelineRegion, TimelineStep } from '@furria/studio/Timeline';
import { currentStepNameOf } from '@furria/studio/timeline-geometry';
import type { TimelineRows } from '@furria/studio/timeline-rows';
import { timelineRowsOf } from '@furria/studio/timeline-rows';
import type { CentreScrub } from '@furria/studio/use-centre-scrub';
import { useCentreScrub } from '@furria/studio/use-centre-scrub';
import { useEditor } from '../edit-context';
import type { ChainSong } from '../edit-view';
import {
  checkedRowsOf,
  draftRowsOf,
  songIdOfTarget,
  songRegionsOf,
  songTargetsOf,
  videoBlocksOf,
} from '../edit-view';
import type { TapDraft } from './use-step-taps';

export interface EditorStripView {
  centre: CentreScrub;
  rows: TimelineRows;
  steps: readonly TimelineStep[];
  activeKey: number | null;
  tag: TimelinePlayheadTag;
  open: number | null;
  flash: TapDraft['flash'];
  regions: readonly TimelineRegion[];
  videos: readonly TimelineBlock[];
}

export interface EditorStripSongs {
  chain: readonly ChainSong[];
  selectedSongId: number | null;
  onTap: (songId: number) => void;
}

const NO_REGIONS: readonly TimelineRegion[] = [];

export const useEditorStrip = (
  songs: EditorStripSongs | null,
  draft: TapDraft | null,
): EditorStripView => {
  const { studio, playback, practice } = useEditor();
  const centre = useCentreScrub({
    player: playback.player,
    length: playback.length,
    countMarks: playback.countMarks,
    targets: songs === null ? [] : songTargetsOf(songs.chain),
    editsRebuildPlayer: true,
    seek: practice.seekTo,
    onTargetTap: (key) => {
      const songId = songIdOfTarget(key);
      if (songId !== null && songs !== null) {
        songs.onTap(songId);
      }
    },
  });

  const rows = timelineRowsOf(studio, playback.paths, practice.step?.stepId ?? null);
  const checked = checkedRowsOf(rows.steps, studio.steps);
  const activeKey = draft === null ? (practice.step?.stepId ?? null) : null;

  return {
    centre,
    rows,
    steps: draft === null ? checked : draftRowsOf(checked, draft.spans),
    activeKey,
    tag: { name: draft === null ? currentStepNameOf({ steps: checked, activeKey }) : draft.tag },
    open: draft?.open ?? null,
    flash: draft?.flash ?? null,
    regions: songs === null ? NO_REGIONS : songRegionsOf(songs.chain, songs.selectedSongId),
    videos: videoBlocksOf(studio.videos, practice.seekTo),
  };
};
