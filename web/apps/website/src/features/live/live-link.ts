import { redirect } from '@tanstack/react-router';
import { eventSlugOf } from './live-event-path';
import { requestLiveLink } from './requests';

export const followLiveLink = async (): Promise<void> => {
  const link = await requestLiveLink();
  const eventSlug = eventSlugOf(link.eventPath);

  if (link.target === 'eventPage' && eventSlug !== null) {
    throw redirect({ to: '/events/$eventSlug', params: { eventSlug }, replace: true });
  }
  if (link.target !== 'evening') {
    throw redirect({ to: '/events', replace: true });
  }
};
