import { KkDensePanel } from '@furria/ui/KkDensePanel';
import { KkLiveDeskBadge } from '@furria/ui/KkLiveDeskBadge';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { BADGES, EVENT_STATE_LABELS, toEventDayLabel } from '../live-direction-copy';
import { eventLineStateOf } from '../live-direction-view';
import type { LiveDirectionEventSummary } from '../schemas';

const LIVE_BADGE = <KkLiveDeskBadge mode="live" label={BADGES.live} />;
const TRIAL_BADGE = <KkLiveDeskBadge mode="trial" label={BADGES.trial} />;

interface LiveDirectionEventLineProps {
  event: LiveDirectionEventSummary;
}

export const LiveDirectionEventLine: FC<LiveDirectionEventLineProps> = ({ event }) => {
  const day = toEventDayLabel(event.startsAt);
  const stateLabel = EVENT_STATE_LABELS[event.state];
  const meta = [{ text: day }, { text: stateLabel }];
  const params = { eventId: String(event.eventId) };
  const accessibleLabel = `${event.title}, ${day}, ${stateLabel}`;
  const anchor = <KkDensePanel.Icon name="live" tone="muted" />;
  const trailing =
    event.state === 'live' ? LIVE_BADGE : event.state === 'trialLive' ? TRIAL_BADGE : undefined;

  return (
    <KkDensePanel.Line
      anchor={anchor}
      title={event.title}
      meta={meta}
      state={eventLineStateOf(event.state)}
      trailing={trailing}
      accessibleLabel={accessibleLabel}
      component={Link}
      to="/live-direction/$eventId"
      params={params}
    />
  );
};
