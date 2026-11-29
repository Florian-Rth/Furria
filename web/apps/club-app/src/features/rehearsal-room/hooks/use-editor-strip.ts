import type { TimelinePlayheadTag } from '@furria/studio/studio-timeline-layers';
import type { TimelineBlock, TimelineRegion, TimelineStep } from '@furria/studio/Timeline';
import type { TimelineLooseChip } from '@furria/studio/TimelineLoose';
import { currentStepNameOf } from '@furria/studio/timeline-geometry';
import type { TimelineRows } from '@furria/studio/timeline-rows';
import { timelineRowsOf } from '@furria/studio/timeline-rows';
import type { CentreScrub } from '@furria/studio/use-centre-scrub';
import { useCentreScrub } from '@furria/studio/use-centre-scrub';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import { looseChipTextOf } from '../edit-copy';
import type { ChainSong, LooseChip } from '../edit-view';
import {
  checkedRowsOf,
  draftRowsOf,
  looseKeyOfTarget,
  looseRangeOf,
  looseTargetsOf,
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
  loose: readonly TimelineLooseChip[];
}

export interface EditorStripSongs {
  chain: readonly ChainSong[];
  selectedSongId: number | null;
  onTap: (songId: number) => void;
}

export interface EditorStripLoose {
  chips: readonly LooseChip[];
  selectedKey: string | null;
  onTap: (key: string) => void;
}

const NO_REGIONS: readonly TimelineRegion[] = [];
const NO_LOOSE: readonly LooseChip[] = [];

export const useEditorStrip = (
  songs: EditorStripSongs | null,
  draft: TapDraft | null,
  loose: EditorStripLoose | null = null,
): EditorStripView => {
  const { studio, playback, practice } = useEditor();
  const [pxPerSecond, setPxPerSecond] = useState(0);
  const looseChips = loose?.chips ?? NO_LOOSE;
  const { length } = playback;
  const centre = useCentreScrub({
    player: playback.player,
    length,
    countMarks: playback.countMarks,
    targets: [
      ...(songs === null ? [] : songTargetsOf(songs.chain)),
      ...looseTargetsOf(looseChips, pxPerSecond, length),
    ],
    editsRebuildPlayer: true,
    seek: practice.seekTo,
    onTargetTap: (key) => {
      const songId = songIdOfTarget(key);
      const looseKey = looseKeyOfTarget(key);
      if (songId !== null && songs !== null) {
        songs.onTap(songId);
      }
      if (looseKey !== null && loose !== null) {
        loose.onTap(looseKey);
      }
    },
  });
  if (centre.pxPerSecond !== pxPerSecond) {
    setPxPerSecond(centre.pxPerSecond);
  }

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
    loose:
      length <= 0
        ? []
        : looseChips.map((chip) => ({
            key: chip.key,
            range: looseRangeOf(chip.seconds, pxPerSecond, length),
            text: looseChipTextOf(chip.steps.length),
            selected: chip.key === loose?.selectedKey,
          })),
  };
};
