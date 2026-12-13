import type { ComingEventView } from '@/features/live/live-view';
import { comingEventsOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { publicEvents } from '@/lib/public-events/api';

export type ComingEvents = { status: 'loading' } | { status: 'ready'; events: ComingEventView[] };

export const useComingEvents = (evening: PublicLiveEvening): ComingEvents => {
  const source = publicEvents.useSource();

  if (source.status === 'loading') {
    return { status: 'loading' };
  }

  return {
    status: 'ready',
    events: source.status === 'ready' ? comingEventsOf(evening, source.data) : [],
  };
};
