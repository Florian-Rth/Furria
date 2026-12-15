import { createFileRoute } from '@tanstack/react-router';
import { ClothingHubPage } from '@/features/manage-clothing/components/ClothingHubPage';

export const Route = createFileRoute('/_app/manage/clothing')({
  component: ClothingHubPage,
});
