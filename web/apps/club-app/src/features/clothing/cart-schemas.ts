import { z } from 'zod';
import { ClothingArticleKindSchema, ClothingSilhouetteSchema } from './clothing-enums';

export const CartItemSchema = z.object({
  clothingVariantId: z.int().positive(),
  clothingArticleId: z.int().positive(),
  articleName: z.string(),
  kind: ClothingArticleKindSchema,
  silhouette: ClothingSilhouetteSchema,
  colourName: z.string(),
  colourHex: z.string(),
  size: z.string(),
  unitPriceCents: z.int().nonnegative(),
});
export type CartItem = z.infer<typeof CartItemSchema>;

export const CartLineSchema = CartItemSchema.extend({ quantity: z.int() });
export type CartLine = z.infer<typeof CartLineSchema>;

export const OrderRequestSchema = z.object({
  signature: z.string(),
  requestKey: z.string().min(1),
});
export type OrderRequest = z.infer<typeof OrderRequestSchema>;

export const StoredCartSchema = z
  .object({ lines: z.array(CartLineSchema.nullable().catch(null)).catch([]) })
  .catch({ lines: [] });
export type StoredCart = z.infer<typeof StoredCartSchema>;
