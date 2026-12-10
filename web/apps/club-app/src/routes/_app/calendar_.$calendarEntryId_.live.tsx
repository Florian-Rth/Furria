import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { LiveFollowPage } from '@/features/live-follow/components/LiveFollowPage';

const LiveFollowRoute: FC = () => {
  const { calendarEntryId } = Route.useParams();

  return <LiveFollowPage calendarEntryId={calendarEntryId} />;
};

export const Route = createFileRoute('/_app/calendar_/$calendarEntryId_/live')({
  component: LiveFollowRoute,
});
