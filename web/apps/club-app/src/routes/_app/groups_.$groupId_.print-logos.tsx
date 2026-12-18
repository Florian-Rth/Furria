import { createFileRoute } from '@tanstack/react-router';
import { GroupPrintLogosScreen } from '@/features/group-hub/components/GroupPrintLogosScreen';

export const Route = createFileRoute('/_app/groups_/$groupId_/print-logos')({
  component: GroupPrintLogosScreen,
});
