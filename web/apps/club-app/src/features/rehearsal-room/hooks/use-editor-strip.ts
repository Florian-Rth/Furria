import type { TimelineBlock, TimelineRegion } from '@furria/studio/Timeline';
import type { TimelineRows } from '@furria/studio/timeline-rows';
import { timelineRowsOf } from '@furria/studio/timeline-rows';
import type { CentreScrub } from '@furria/studio/use-centre-scrub';
import { useCentreScrub } from '@furria/studio/use-centre-scrub';
import { useEditor } from '../edit-context';
import type { ChainSong } from '../edit-view';
import { songIdOfTarget, songRegionsOf, songTargetsOf, videoBlocksOf } from '../edit-view';

export interface EditorStripView {
  centre: CentreScrub;
  rows: TimelineRows;
  regions: readonly TimelineRegion[];
  videos: readonly TimelineBlock[];
}

export interface EditorStripSongs {
  chain: readonly ChainSong[];
  selectedSongId: number | null;
  onTap: (songId: number) => void;
}

const NO_REGIONS: readonly TimelineRegion[] = [];

export const useEditorStrip = (songs: EditorStripSongs | null): EditorStripView => {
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

  return {
    centre,
    rows: timelineRowsOf(studio, playback.paths, practice.step?.stepId ?? null),
    regions: songs === null ? NO_REGIONS : songRegionsOf(songs.chain, songs.selectedSongId),
    videos: videoBlocksOf(studio.videos, practice.seekTo),
  };
};
