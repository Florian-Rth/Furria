import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActEditSearchSchema } from '@/features/acts/schemas';
import { RehearsalEditPage } from '@/features/rehearsal-room/components/RehearsalEditPage';

const EditRoute: FC = () => {
  const { actId } = Route.useParams();
  const search = Route.useSearch();

  return <RehearsalEditPage actId={actId} search={search} />;
};

export const Route = createFileRoute('/_app/acts_/$actId_/edit')({
  validateSearch: ActEditSearchSchema,
  component: EditRoute,
});
