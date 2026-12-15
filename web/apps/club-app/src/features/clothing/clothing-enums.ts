import { z } from 'zod';

export const ClothingArticleKindSchema = z.enum(['sale', 'loan']);
export type ClothingArticleKind = z.infer<typeof ClothingArticleKindSchema>;

export const ClothingCategorySchema = z.enum([
  'tops',
  'jackets',
  'headwear',
  'accessories',
  'uniform',
]);
export type ClothingCategory = z.infer<typeof ClothingCategorySchema>;

export const ClothingSilhouetteSchema = z.enum([
  'hoodie',
  'tShirt',
  'polo',
  'softshell',
  'jacket',
  'uniformJacket',
  'trousers',
  'beanie',
  'cap',
  'hat',
  'scarf',
]);
export type ClothingSilhouette = z.infer<typeof ClothingSilhouetteSchema>;

export const ClothingAvailabilitySchema = z.enum(['inStock', 'notInStock', 'inBatch']);
export type ClothingAvailability = z.infer<typeof ClothingAvailabilitySchema>;

export const ClothingOrderStatusSchema = z.enum([
  'ordered',
  'ready',
  'partlyReady',
  'partlyPickedUp',
  'pickedUp',
  'cancelled',
]);
export type ClothingOrderStatus = z.infer<typeof ClothingOrderStatusSchema>;

export const ClothingSupplySchema = z.enum(['stock', 'waiting', 'batch']);
export type ClothingSupply = z.infer<typeof ClothingSupplySchema>;

export const ClothingOrderLineStateSchema = z.enum(['open', 'handedOut', 'cancelled']);
export type ClothingOrderLineState = z.infer<typeof ClothingOrderLineStateSchema>;
