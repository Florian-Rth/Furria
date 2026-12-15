import { z } from 'zod';
import {
  PlotFoilMaterialSchema,
  PlotFontSchema,
  PrintElementSchema,
  PrintLogoKindSchema,
  PrintPlacementSchema,
} from '@/features/clothing/print-schemas';
import { ClothingGroupSchema } from '@/features/clothing/schemas';
import { PictureSchema } from '@/lib/api/schemas';

export const ClothingSettingsSchema = z.object({
  printRateCentsPerCm: z.int().nonnegative(),
});
export type ClothingSettings = z.infer<typeof ClothingSettingsSchema>;

export const ManagedPlotFoilSchema = z.object({
  plotFoilId: z.int().positive(),
  name: z.string(),
  colourHex: z.string(),
  material: PlotFoilMaterialSchema,
  isInStock: z.boolean(),
  sortOrder: z.int(),
  isUsedByTemplates: z.boolean(),
  isRetired: z.boolean(),
});
export type ManagedPlotFoil = z.infer<typeof ManagedPlotFoilSchema>;

export const ManagedPlotFoilsSchema = z.object({ foils: z.array(ManagedPlotFoilSchema) });
export type ManagedPlotFoils = z.infer<typeof ManagedPlotFoilsSchema>;

export const CreatedPlotFoilSchema = z.object({ plotFoilId: z.int().positive() });
export type CreatedPlotFoil = z.infer<typeof CreatedPlotFoilSchema>;

export const PrintTemplateSlotSchema = z.object({
  placement: PrintPlacementSchema,
  element: PrintElementSchema,
  maxChars: z.int().nullable(),
  fontKey: PlotFontSchema.nullable(),
  plotFoilId: z.int().positive(),
  textHeightMm: z.int().positive().nullable(),
});
export type PrintTemplateSlot = z.infer<typeof PrintTemplateSlotSchema>;

export const ManagedPrintTemplateSchema = z.object({
  printTemplateId: z.int().positive(),
  name: z.string(),
  sortOrder: z.int(),
  isActive: z.boolean(),
  slots: z.array(PrintTemplateSlotSchema),
});
export type ManagedPrintTemplate = z.infer<typeof ManagedPrintTemplateSchema>;

export const ManagedPrintTemplatesSchema = z.object({
  templates: z.array(ManagedPrintTemplateSchema),
});
export type ManagedPrintTemplates = z.infer<typeof ManagedPrintTemplatesSchema>;

export const CreatedPrintTemplateSchema = z.object({ printTemplateId: z.int().positive() });
export type CreatedPrintTemplate = z.infer<typeof CreatedPrintTemplateSchema>;

export const PrintLogoSchema = z.object({
  printLogoId: z.int().positive(),
  name: z.string(),
  kind: PrintLogoKindSchema,
  svgMarkup: z.string().nullable(),
  image: PictureSchema.nullable(),
  ownerGroup: ClothingGroupSchema.nullable(),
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
