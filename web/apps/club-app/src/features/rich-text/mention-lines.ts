import { format } from 'date-fns';
import { de } from 'date-fns/locale/de';
import { ENTRY_LOOK_LABELS } from '@/lib/calendar-copy';
import { CANCELLED_WORD, NEWS_POST_LINE } from './rich-text-copy';

const MOMENT = 'EEEEEE, d. MMM yyyy · HH:mm';
const DAY = 'd. MMMM yyyy';

export const mentionMomentOf = (iso: string): string =>
  format(new Date(iso), MOMENT, { locale: de });

export const mentionDayOf = (iso: string): string => format(new Date(iso), DAY, { locale: de });

const LINE_SEPARATOR = ' · ';

export interface CalendarMentionFacts {
  startsAt: string;
  isCancelled?: boolean;
  isDressRehearsal?: boolean;
}

export const calendarMentionLineOf = (facts: CalendarMentionFacts): string =>
  [
    ...(facts.isDressRehearsal === true ? [ENTRY_LOOK_LABELS.dressRehearsal] : []),
    mentionMomentOf(facts.startsAt),
    ...(facts.isCancelled === true ? [CANCELLED_WORD] : []),
  ].join(LINE_SEPARATOR);

export const newsPostMentionLineOf = (publishedAt: string): string =>
  `${NEWS_POST_LINE} ${mentionDayOf(publishedAt)}`;
