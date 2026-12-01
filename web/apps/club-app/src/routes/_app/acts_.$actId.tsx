import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActScreenSearchSchema } from '@/features/acts/schemas';
import { RehearsalLandingPage } from '@/features/rehearsal-room/components/RehearsalLandingPage';

const ActRoute: FC = () => {
  const { actId } = Route.useParams();
  const search = Route.useSearch();

  return <RehearsalLandingPage actId={actId} search={search} />;
};

export const Route = createFileRoute('/_app/acts_/$actId')({
  validateSearch: ActScreenSearchSchema,
  component: ActRoute,
});
