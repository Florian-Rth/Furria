import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActEditPage } from '@/features/acts/components/ActEditPage';
import { ActEditSearchSchema } from '@/features/acts/schemas';

const ActEditRoute: FC = () => {
  const { actId } = Route.useParams();
  const search = Route.useSearch();

  return <ActEditPage actId={actId} search={search} />;
};

export const Route = createFileRoute('/_app/acts_/$actId_/edit')({
  validateSearch: ActEditSearchSchema,
  component: ActEditRoute,
});
