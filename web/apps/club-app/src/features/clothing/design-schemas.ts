import { z } from 'zod';
import {
  PlotFoilMaterialSchema,
  PlotFontSchema,
  PrintElementSchema,
  PrintPlacementSchema,
} from './print-schemas';

export const DesignLayerKindSchema = z.enum(['text', 'logo', 'shape']);
export type DesignLayerKind = z.infer<typeof DesignLayerKindSchema>;

export const ClothingDesignLayerSchema = z.object({
  kind: DesignLayerKindSchema,
  xMm: z.number(),
  yMm: z.number(),
  rotationDeg: z.number(),
  scale: z.number(),
  plotFoilId: z.int().positive().nullable(),
  text: z.string().nullable(),
  fontKey: PlotFontSchema.nullable(),
  pathData: z.string().nullable(),
  printLogoId: z.int().positive().nullable(),
  boxWidthMm: z.number().nullable(),
  boxHeightMm: z.number().nullable(),
});
export type ClothingDesignLayer = z.infer<typeof ClothingDesignLayerSchema>;

export const ClothingDesignAreaSchema = z.object({
  printAreaId: z.int().positive(),
  layers: z.array(ClothingDesignLayerSchema),
});
export type ClothingDesignArea = z.infer<typeof ClothingDesignAreaSchema>;

export const ClothingDesignDataSchema = z.object({
  printTemplateId: z.int().positive().nullable(),
  areas: z.array(ClothingDesignAreaSchema),
});
export type ClothingDesignData = z.infer<typeof ClothingDesignDataSchema>;

export const ClothingDesignQuoteSchema = z.object({
  printPriceCents: z.int().nonnegative(),
  areas: z.array(
    z.object({
      printAreaId: z.int().positive(),
      designHeightMm: z.number(),
      priceCents: z.int().nonnegative(),
    }),
  ),
});
export type ClothingDesignQuote = z.infer<typeof ClothingDesignQuoteSchema>;

export const ClothingShopTemplateSlotSchema = z.object({
  placement: PrintPlacementSchema,
  element: PrintElementSchema,
  maxChars: z.int().nullable(),
  fontKey: PlotFontSchema.nullable(),
  plotFoilId: z.int().positive(),
});
export type ClothingShopTemplateSlot = z.infer<typeof ClothingShopTemplateSlotSchema>;

export const ClothingShopTemplateSchema = z.object({
  printTemplateId: z.int().positive(),
  name: z.string(),
  slots: z.array(ClothingShopTemplateSlotSchema),
});
export type ClothingShopTemplate = z.infer<typeof ClothingShopTemplateSchema>;

export const ClothingShopFoilSchema = z.object({
  plotFoilId: z.int().positive(),
  name: z.string(),
  colourHex: z.string(),
  material: PlotFoilMaterialSchema,
});
export type ClothingShopFoil = z.infer<typeof ClothingShopFoilSchema>;
