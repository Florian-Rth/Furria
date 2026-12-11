import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useComingEvents } from '@/features/live/hooks/use-coming-events';
import {
  COMING_EVENTS_HEAD,
  COMING_EVENTS_LOADING,
  COMING_EVENTS_NONE,
} from '@/features/live/live-copy';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveComingEventRow } from './LiveComingEventRow';
import { LiveListPanel } from './LiveListPanel';
import { LiveQuietRow } from './LiveQuietRow';
import { LiveSectionHead } from './LiveSectionHead';

const LOADING_ROW = <LiveQuietRow text={COMING_EVENTS_LOADING} />;
const NONE_ROW = <LiveQuietRow text={COMING_EVENTS_NONE} />;

interface LiveComingEventsProps {
  evening: PublicLiveEvening;
}

export const LiveComingEvents: FC<LiveComingEventsProps> = ({ evening }) => {
  const coming = useComingEvents(evening);
  const events = coming.status === 'ready' ? coming.events : [];
  const rows = events.map((event) => <LiveComingEventRow key={event.key} event={event} />);
  const quiet = coming.status === 'loading' ? LOADING_ROW : NONE_ROW;
  const placeholder = rows.length === 0 ? quiet : null;

  return (
    <Stack component="section" sx={{ gap: 1, minWidth: 0 }}>
      <LiveSectionHead title={COMING_EVENTS_HEAD} />
      <LiveListPanel label={COMING_EVENTS_HEAD}>
        {rows}
        {placeholder}
      </LiveListPanel>
    </Stack>
  );
};
