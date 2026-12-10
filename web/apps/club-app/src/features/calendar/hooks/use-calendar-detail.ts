import type { KkIconName } from '@furria/ui/KkIcon';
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
}

export const useCalendarDetail = (entry: CalendarEntry): CalendarDetail => {
  const managesEvents = usePermissions().has(PERMISSION_KEYS.eventsManage);
  const { authoring } = useCalendarAuthoring();
  const opensEvent = entry.kind === 'event' && managesEvents;

  return {
    view: toDetailView(entry),
    editLink: authoring?.linkOf(entry) ?? null,
    mayModerate: authoring?.mayOwn(entry) ?? false,
    eventLink: opensEvent ? eventLinkOf(entry) : null,
  };
};
