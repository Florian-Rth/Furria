import type { TimelineRows } from '@furria/studio/timeline-rows';
import { timelineRowsOf } from '@furria/studio/timeline-rows';
import type { CentreScrub } from '@furria/studio/use-centre-scrub';
import { useCentreScrub } from '@furria/studio/use-centre-scrub';
import type { Practice } from '@furria/studio/use-practice';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import type { ActStudio } from '@/features/acts/schemas';

export interface PracticeStrip {
  rows: TimelineRows;
  centre: CentreScrub;
}

const NO_TARGETS = [] as const;

export const usePracticeStrip = (
  studio: ActStudio,
  playback: StudioPlayback,
  practice: Practice,
): PracticeStrip => {
  const centre = useCentreScrub({
    player: playback.player,
    length: playback.length,
    countMarks: playback.countMarks,
    targets: NO_TARGETS,
    seek: practice.seekTo,
  });

  return { rows: timelineRowsOf(studio, playback.paths, practice.step?.stepId ?? null), centre };
};
