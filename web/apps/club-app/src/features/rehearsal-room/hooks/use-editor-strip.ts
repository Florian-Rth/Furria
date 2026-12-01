import type { TimelinePlayheadTag } from '@furria/studio/studio-timeline-layers';
import type { TimelineLooseChip } from '@furria/studio/TimelineLoose';
import { currentStepNameOf } from '@furria/studio/timeline-geometry';
import type { TimelineRows } from '@furria/studio/timeline-rows';
import { timelineRowsOf } from '@furria/studio/timeline-rows';
import type {
  TimelineBlock,
  TimelineRegion,
  TimelineStep,
  TimelineWalk,
} from '@furria/studio/timeline-types';
import type { CentreScrub } from '@furria/studio/use-centre-scrub';
import { useCentreScrub } from '@furria/studio/use-centre-scrub';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import { looseChipTextOf } from '../edit-copy';
import type { ChainSong, LooseChip, VideoDraft } from '../edit-view';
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
  videoIdOfTarget,
  videoTargetsOf,
  walkOfTarget,
  walkTargetsOf,
} from '../edit-view';
import type { TapDraft } from './use-step-taps';

export interface EditorStripView {
  centre: CentreScrub;
  rows: TimelineRows;
  steps: readonly TimelineStep[];
  walks: readonly TimelineWalk[];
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

export interface EditorStripWalks {
  selectedKey: string | null;
  onTap: (walk: TimelineWalk) => void;
}

export interface EditorStripVideos {
  selectedVideoId: number | null;
  draft: VideoDraft | null;
  onTap: (videoId: number) => void;
}

const NO_REGIONS: readonly TimelineRegion[] = [];
const NO_LOOSE: readonly LooseChip[] = [];
const NO_WALKS: readonly TimelineWalk[] = [];
const NO_PICK = (): void => undefined;

export const useEditorStrip = (
  songs: EditorStripSongs | null,
  draft: TapDraft | null,
  loose: EditorStripLoose | null,
  videos: EditorStripVideos | null,
  walks: EditorStripWalks | null,
): EditorStripView => {
  const { studio, playback, practice, snap } = useEditor();
  const [pxPerSecond, setPxPerSecond] = useState(0);
  const looseChips = loose?.chips ?? NO_LOOSE;
  const { length } = playback;
  const rows = timelineRowsOf(studio, playback.paths, practice.step?.stepId ?? null);
  const shownWalks = draft === null ? rows.walks : NO_WALKS;
  const centre = useCentreScrub({
    player: playback.player,
    length,
    seek: practice.seekTo,
    snap,
    taps: {
      targets: [
        ...(songs === null ? [] : songTargetsOf(songs.chain)),
        ...looseTargetsOf(looseChips, pxPerSecond, length),
        ...(videos === null ? [] : videoTargetsOf(studio.videos, videos.draft)),
        ...(walks === null ? [] : walkTargetsOf(shownWalks)),
      ],
      onTap: (key) => {
        const songId = songIdOfTarget(key);
        const looseKey = looseKeyOfTarget(key);
        const videoId = videoIdOfTarget(key);
        const walk = walkOfTarget(key, shownWalks);
        if (walk !== null && walks !== null) {
          walks.onTap(walk);
        }
        if (videoId !== null && videos !== null) {
          videos.onTap(videoId);
        }
        if (songId !== null && songs !== null) {
          songs.onTap(songId);
        }
        if (looseKey !== null && loose !== null) {
          loose.onTap(looseKey);
        }
      },
    },
  });
  if (centre.pxPerSecond !== pxPerSecond) {
    setPxPerSecond(centre.pxPerSecond);
  }

  const checked = checkedRowsOf(rows.steps, studio.steps);
  const activeKey = draft === null ? (practice.step?.stepId ?? null) : null;

  return {
    centre,
    rows,
    steps: draft === null ? checked : draftRowsOf(checked, draft.spans),
    walks: shownWalks,
    activeKey,
    tag: { name: draft === null ? currentStepNameOf({ steps: checked, activeKey }) : draft.tag },
    open: draft?.open ?? null,
    flash: draft?.flash ?? null,
    regions: songs === null ? NO_REGIONS : songRegionsOf(songs.chain, songs.selectedSongId),
    videos: videoBlocksOf(
      studio.videos,
      videos?.selectedVideoId ?? null,
      videos?.draft ?? null,
      videos?.onTap ?? NO_PICK,
    ),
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
