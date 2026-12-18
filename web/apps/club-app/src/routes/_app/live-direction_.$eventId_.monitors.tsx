import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { LiveDirectionMonitorsPage } from '@/features/live-direction/components/LiveDirectionMonitorsPage';

const LiveDirectionMonitorsRoute: FC = () => {
  const { eventId } = Route.useParams();

  return <LiveDirectionMonitorsPage eventId={eventId} />;
};

export const Route = createFileRoute('/_app/live-direction_/$eventId_/monitors')({
  component: LiveDirectionMonitorsRoute,
});
