import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActKindEditScreen } from '@/features/act-kinds/components/ActKindEditScreen';
import { parsePositiveId } from '@/lib/positive-id';

const ActKindRoute: FC = () => {
  const { actKindId } = Route.useParams();
  const id = parsePositiveId(actKindId);

  return <ActKindEditScreen actKindId={id} />;
};

export const Route = createFileRoute('/_app/events_/acts_/kinds_/$actKindId')({
  component: ActKindRoute,
});
