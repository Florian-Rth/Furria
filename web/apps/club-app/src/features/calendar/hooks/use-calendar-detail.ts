import type { KkIconName } from '@furria/ui/KkIcon';
import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useCurrentLiveQuery } from '@/features/live-follow/api';
import { LIVE_SHEET_ID } from '@/features/live-follow/live-follow-copy';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { EVENT_LINK_LABELS } from '../calendar-agenda-copy';
import type { CalendarDetailView } from '../calendar-agenda-view';
import { toDetailView } from '../calendar-agenda-view';
import type { CalendarEntryLink } from '../calendar-authoring';
import type { CalendarEntry } from '../schemas';
import { useCalendarAuthoring } from './use-calendar-authoring';

export interface CalendarEventLink {
  to: '/events/$eventId';
  params: { eventId: string };
  label: string;
  icon: KkIconName;
}

const eventLinkOf = (entry: CalendarEntry): CalendarEventLink => ({
  to: '/events/$eventId',
  params: { eventId: String(entry.calendarEntryId) },
  label: entry.isDressRehearsal ? EVENT_LINK_LABELS.dressRehearsal : EVENT_LINK_LABELS.event,
  icon: entry.isDressRehearsal ? 'stage' : 'tickets',
});

export interface CalendarDetail {
  view: CalendarDetailView;
  editLink: CalendarEntryLink | null;
  mayModerate: boolean;
  eventLink: CalendarEventLink | null;
  openLive: (() => void) | null;
}

export const useCalendarDetail = (entry: CalendarEntry): CalendarDetail => {
  const managesEvents = usePermissions().has(PERMISSION_KEYS.eventsManage);
  const { authoring } = useCalendarAuthoring();
  const opensEvent = entry.kind === 'event' && managesEvents;
  const liveEventId = useCurrentLiveQuery().data?.live?.eventId ?? null;
  const isLive = entry.kind === 'event' && liveEventId === entry.calendarEntryId;
  const sheets = useKkSheetCommands();

  const openLive = (): void => {
    sheets.open(LIVE_SHEET_ID);
  };

  return {
    view: toDetailView(entry),
    editLink: authoring?.linkOf(entry) ?? null,
    mayModerate: authoring?.mayOwn(entry) ?? false,
    eventLink: opensEvent ? eventLinkOf(entry) : null,
    openLive: isLive ? openLive : null,
  };
};
