import { KkChip } from '@furria/ui/KkChip';
import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { toDayNumberLabel, toWeekdayEyebrow } from '@/lib/calendar-days';
import { toClubCalendarMeta } from '../club-calendar-meta';
import type { ClubCalendarEntry } from '../schemas';

const RUNNING_CHIP_LABEL = 'läuft gerade';

interface CalendarRowProps {
  entry: ClubCalendarEntry;
}

export const CalendarRow: FC<CalendarRowProps> = ({ entry }) => {
  const tone = entry.isRunning ? 'accent' : 'neutral';
  const chip = entry.isRunning ? (
    <KkChip tone="accent" size="small" dot live>
      {RUNNING_CHIP_LABEL}
    </KkChip>
  ) : undefined;
  const meta = toClubCalendarMeta(entry);

  return (
    <KkFactRow
      title={entry.title}
      span={toDayNumberLabel(entry.startsAt)}
      spanLabel={toWeekdayEyebrow(entry.startsAt)}
      meta={meta}
      tone={tone}
      chip={chip}
    />
  );
};
