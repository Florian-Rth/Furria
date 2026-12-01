import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActScreenSearchSchema } from '@/features/acts/schemas';
import { RehearsalSettingsPage } from '@/features/rehearsal-room/components/RehearsalSettingsPage';

const SettingsRoute: FC = () => {
  const { actId } = Route.useParams();
  const search = Route.useSearch();

  return <RehearsalSettingsPage actId={actId} search={search} />;
};

export const Route = createFileRoute('/_app/acts_/$actId_/settings')({
  validateSearch: ActScreenSearchSchema,
  component: SettingsRoute,
});
