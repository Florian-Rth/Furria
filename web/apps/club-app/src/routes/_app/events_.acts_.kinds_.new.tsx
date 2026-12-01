import { createFileRoute } from '@tanstack/react-router';
import { ActKindCreateScreen } from '@/features/act-kinds/components/ActKindCreateScreen';

export const Route = createFileRoute('/_app/events_/acts_/kinds_/new')({
  component: ActKindCreateScreen,
});
