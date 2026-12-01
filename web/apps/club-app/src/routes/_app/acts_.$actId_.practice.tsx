import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActScreenSearchSchema } from '@/features/acts/schemas';
import { RehearsalPracticePage } from '@/features/rehearsal-room/components/RehearsalPracticePage';

const ActPracticeRoute: FC = () => {
  const { actId } = Route.useParams();
  const search = Route.useSearch();

  return <RehearsalPracticePage actId={actId} search={search} />;
};

export const Route = createFileRoute('/_app/acts_/$actId_/practice')({
  validateSearch: ActScreenSearchSchema,
  component: ActPracticeRoute,
});
