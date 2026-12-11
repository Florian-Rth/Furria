import { ENTRY_LOOK_LABELS } from '@/lib/calendar-copy';
import type { ClubCalendarEntry } from './schemas';

const META_SEPARATOR = ' · ';

export const toClubCalendarMeta = (
  entry: Pick<ClubCalendarEntry, 'isDressRehearsal' | 'venueName'>,
): string | undefined => {
  const parts = [
    ...(entry.isDressRehearsal ? [ENTRY_LOOK_LABELS.dressRehearsal] : []),
    ...(entry.venueName === null ? [] : [entry.venueName]),
  ];

  return parts.length === 0 ? undefined : parts.join(META_SEPARATOR);
};
