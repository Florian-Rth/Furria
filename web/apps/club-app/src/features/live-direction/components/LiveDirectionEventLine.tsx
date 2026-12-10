import { KkDensePanel } from '@furria/ui/KkDensePanel';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { EVENT_STATE_LABELS, toEventDayLabel } from '../live-direction-copy';
import { eventLineStateOf } from '../live-direction-view';
import type { LiveDirectionEventSummary } from '../schemas';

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

  return (
    <KkDensePanel.Line
      anchor={anchor}
      title={event.title}
      meta={meta}
      state={eventLineStateOf(event.state)}
      accessibleLabel={accessibleLabel}
      component={Link}
      to="/live-direction/$eventId"
      params={params}
    />
  );
};
