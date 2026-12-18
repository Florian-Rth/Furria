import { z } from 'zod';

export const PrintSideSchema = z.enum(['front', 'back']);
export type PrintSide = z.infer<typeof PrintSideSchema>;

export const PrintPlacementSchema = z.enum([
  'breastLeft',
  'breastRight',
  'frontCenter',
  'backTop',
  'backCenter',
  'backBottom',
  'sleeveLeft',
  'sleeveRight',
]);
export type PrintPlacement = z.infer<typeof PrintPlacementSchema>;

export const PrintElementSchema = z.enum(['logo', 'text', 'number']);
export type PrintElement = z.infer<typeof PrintElementSchema>;

export const PrintSlotFillSchema = z.enum(['member', 'fixed', 'groupName']);
export type PrintSlotFill = z.infer<typeof PrintSlotFillSchema>;

export const PlotFontSchema = z.enum(['block', 'clear', 'classic', 'script']);
export type PlotFont = z.infer<typeof PlotFontSchema>;

export const PlotFoilMaterialSchema = z.enum(['flex', 'flock', 'glitter']);
export type PlotFoilMaterial = z.infer<typeof PlotFoilMaterialSchema>;

export const PrintTemplateSlotSchema = z.object({
  placement: PrintPlacementSchema,
  element: PrintElementSchema,
  fill: PrintSlotFillSchema,
  fixedText: z.string().nullable(),
  fixedLogoId: z.int().positive().nullable(),
  maxChars: z.int().nullable(),
  fontKey: PlotFontSchema.nullable(),
  boxLeft: z.number(),
  boxTop: z.number(),
  boxWidth: z.number(),
  boxHeight: z.number(),
  plotFoilId: z.int().positive(),
});
export type PrintTemplateSlot = z.infer<typeof PrintTemplateSlotSchema>;

export const PrintAreaSchema = z.object({
  printAreaId: z.int().positive(),
  name: z.string(),
  side: PrintSideSchema,
  placement: PrintPlacementSchema,
  rectLeft: z.number(),
  rectTop: z.number(),
  rectWidth: z.number(),
  rectHeight: z.number(),
  maxWidthMm: z.int(),
  maxHeightMm: z.int(),
});
export type PrintArea = z.infer<typeof PrintAreaSchema>;
