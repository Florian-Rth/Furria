import { createFileRoute } from '@tanstack/react-router';
import { ActKindsPage } from '@/features/act-kinds/components/ActKindsPage';

export const Route = createFileRoute('/_app/events_/acts_/kinds')({
  component: ActKindsPage,
});
