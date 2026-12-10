const EVENT_PATH_PREFIX = '/events/';

export const eventSlugOf = (eventPath: string | null): string | null =>
  eventPath?.startsWith(EVENT_PATH_PREFIX) ? eventPath.slice(EVENT_PATH_PREFIX.length) : null;
