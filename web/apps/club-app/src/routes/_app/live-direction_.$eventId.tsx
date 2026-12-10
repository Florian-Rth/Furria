import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { LiveDirectionPage } from '@/features/live-direction/components/LiveDirectionPage';

const LiveDirectionEventRoute: FC = () => {
  const { eventId } = Route.useParams();

  return <LiveDirectionPage eventId={eventId} />;
};

export const Route = createFileRoute('/_app/live-direction_/$eventId')({
  component: LiveDirectionEventRoute,
});
