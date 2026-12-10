import type { FC } from 'react';
import { ScreenNotFound } from '@/features/session/components/ScreenNotFound';
import { parsePositiveId } from '@/lib/positive-id';
import { LiveFollowScreen } from './LiveFollowScreen';

interface LiveFollowPageProps {
  calendarEntryId: string;
}

export const LiveFollowPage: FC<LiveFollowPageProps> = ({ calendarEntryId }) => {
  const id = parsePositiveId(calendarEntryId);

  if (id === null) {
    return <ScreenNotFound />;
  }

  return <LiveFollowScreen calendarEntryId={id} />;
};
