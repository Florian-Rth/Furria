import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { LiveDirectionAddPage } from '@/features/live-direction/components/LiveDirectionAddPage';

const LiveDirectionAddRoute: FC = () => {
  const { eventId } = Route.useParams();

  return <LiveDirectionAddPage eventId={eventId} />;
};

export const Route = createFileRoute('/_app/live-direction_/$eventId_/add')({
  component: LiveDirectionAddRoute,
});
