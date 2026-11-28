import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActScreenSearchSchema } from '@/features/acts/schemas';
import { RehearsalStepsPage } from '@/features/rehearsal-room/components/RehearsalStepsPage';

const StepsRoute: FC = () => {
  const { actId } = Route.useParams();
  const search = Route.useSearch();

  return <RehearsalStepsPage actId={actId} search={search} />;
};

export const Route = createFileRoute('/_app/acts_/$actId_/steps')({
  validateSearch: ActScreenSearchSchema,
  component: StepsRoute,
});
