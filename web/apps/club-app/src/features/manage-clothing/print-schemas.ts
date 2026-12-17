import { z } from 'zod';
import {
  PlotFoilMaterialSchema,
  PrintPlacementSchema,
  PrintTemplateSlotSchema,
} from '@/features/clothing/print-schemas';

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

export const ManagedPrintTemplateSchema = z.object({
  printTemplateId: z.int().positive(),
  name: z.string(),
  sortOrder: z.int(),
  isActive: z.boolean(),
  slots: z.array(PrintTemplateSlotSchema),
});
export type ManagedPrintTemplate = z.infer<typeof ManagedPrintTemplateSchema>;

export const PrintReferenceAreaSchema = z.object({
  placement: PrintPlacementSchema,
  articleName: z.string(),
  colourHex: z.string().nullable(),
  maxWidthMm: z.int().positive(),
  maxHeightMm: z.int().positive(),
});
export type PrintReferenceArea = z.infer<typeof PrintReferenceAreaSchema>;

export const ManagedPrintTemplatesSchema = z.object({
  templates: z.array(ManagedPrintTemplateSchema),
  referenceAreas: z.array(PrintReferenceAreaSchema),
});
export type ManagedPrintTemplates = z.infer<typeof ManagedPrintTemplatesSchema>;

export const CreatedPrintTemplateSchema = z.object({ printTemplateId: z.int().positive() });
export type CreatedPrintTemplate = z.infer<typeof CreatedPrintTemplateSchema>;
