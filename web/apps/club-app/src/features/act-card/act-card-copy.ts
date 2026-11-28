import { toActKindLabel } from '@/features/running-order/running-order-copy';
import type { ActKind } from '@/features/running-order/schemas';
import type { StudioCounts } from './act-card-model';
import { musicClockOf } from './act-card-model';

export const DETAILS_TITLE = 'Details';
export const NONE = 'keine';
export const EDITORS_TITLE = 'Mitbearbeitung';
export const WISHES_TITLE = 'Wünsche';
export const MUSIC_TITLE = 'Musik';
export const STEPS_TITLE = 'Schritte';
export const SPOTS_TITLE = 'Plätze';
export const VIDEOS_TITLE = 'Videos';
export const STUDIO_OPEN = 'Im Studio öffnen';
export const SETTINGS_OPEN = 'Einstellungen öffnen';

export const toMusicFigure = (seconds: number): string => musicClockOf(seconds);

export const toMusicSource = (counts: StudioCounts): string =>
  `${counts.songs} ${counts.songs === 1 ? 'Lied' : 'Lieder'}`;

export const toStepsMeta = (counts: StudioCounts): string =>
  `${counts.placedSteps} auf der Musik · ${counts.parts.length} Teile`;

export const toSpotsMeta = (counts: StudioCounts): string =>
  counts.openSpots === 0 ? 'alle besetzt' : `${counts.openSpots} offen`;

export const toVideosMeta = (counts: StudioCounts): string =>
  `${counts.placedVideos} auf der Musik`;

export const toSessionLine = (sessionYear: number): string =>
  `Session ${sessionYear}/${String((sessionYear + 1) % 100).padStart(2, '0')}`;

export const headerFactsOf = (
  kind: ActKind | null,
  sessionYear: number | null,
  afterGroup: boolean,
): string => {
  const parts = [
    kind === null ? null : toActKindLabel(kind),
    sessionYear === null ? null : toSessionLine(sessionYear),
  ].filter((part): part is string => part !== null);

  const line = parts.join(' · ');

  return afterGroup && line !== '' ? ` · ${line}` : line;
};
