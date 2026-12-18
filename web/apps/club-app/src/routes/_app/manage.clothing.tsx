import { createFileRoute } from '@tanstack/react-router';
import { ClothingHubPage } from '@/features/manage-clothing/components/ClothingHubPage';
import { ClothingHubSearchSchema } from '@/features/manage-clothing/schemas';

export const Route = createFileRoute('/_app/manage/clothing')({
  validateSearch: ClothingHubSearchSchema,
  component: ClothingHubPage,
});
