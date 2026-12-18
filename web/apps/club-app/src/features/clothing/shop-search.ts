import { z } from 'zod';

export const ClothingShopSearchSchema = z.object({ filter: z.string().optional() });
export type ClothingShopSearch = z.infer<typeof ClothingShopSearchSchema>;
