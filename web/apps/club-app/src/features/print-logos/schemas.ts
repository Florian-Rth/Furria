import { z } from 'zod';
import { PictureSchema } from '@/lib/api/schemas';

export const PrintLogoKindSchema = z.enum(['vector', 'raster']);
export type PrintLogoKind = z.infer<typeof PrintLogoKindSchema>;

export const PrintLogoGroupSchema = z.object({
  groupId: z.int().positive(),
  name: z.string(),
});
export type PrintLogoGroup = z.infer<typeof PrintLogoGroupSchema>;

export const PrintLogoSchema = z.object({
  printLogoId: z.int().positive(),
  name: z.string(),
  kind: PrintLogoKindSchema,
  svgMarkup: z.string().nullable(),
  image: PictureSchema.nullable(),
  ownerGroup: PrintLogoGroupSchema.nullable(),
  isMine: z.boolean(),
  isPending: z.boolean(),
});
export type PrintLogo = z.infer<typeof PrintLogoSchema>;

export const PrintLogosSchema = z.object({ logos: z.array(PrintLogoSchema) });
export type PrintLogos = z.infer<typeof PrintLogosSchema>;

export const GroupPrintLogoCountsSchema = z.object({
  groups: z.array(z.object({ groupId: z.int().positive(), logoCount: z.int().nonnegative() })),
});
export type GroupPrintLogoCounts = z.infer<typeof GroupPrintLogoCountsSchema>;

export const CreatedPrintLogoSchema = z.object({ printLogoId: z.int().positive() });
export type CreatedPrintLogo = z.infer<typeof CreatedPrintLogoSchema>;
