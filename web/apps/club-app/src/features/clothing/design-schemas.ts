import { z } from 'zod';
import { PrintLogoKindSchema } from '@/features/print-logos/schemas';
import { PictureSchema } from '@/lib/api/schemas';
import {
  PlotFoilMaterialSchema,
  PlotFontSchema,
  PrintElementSchema,
  PrintPlacementSchema,
  PrintSideSchema,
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
  textHeightMm: z.int().positive().nullable(),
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

export const ClothingDesignFoilSchema = z.object({
  plotFoilId: z.int().positive(),
  name: z.string(),
  colourHex: z.string(),
  material: PlotFoilMaterialSchema,
});
export type ClothingDesignFoil = z.infer<typeof ClothingDesignFoilSchema>;

export const ClothingDesignSummaryLayerSchema = z.object({
  kind: DesignLayerKindSchema,
  text: z.string().nullable(),
  fontKey: PlotFontSchema.nullable(),
  foil: ClothingDesignFoilSchema.nullable(),
  logo: z
    .object({ printLogoId: z.int().positive(), name: z.string(), kind: PrintLogoKindSchema })
    .nullable(),
});
export type ClothingDesignSummaryLayer = z.infer<typeof ClothingDesignSummaryLayerSchema>;

export const ClothingDesignSummaryAreaSchema = z.object({
  printAreaId: z.int().positive(),
  name: z.string(),
  side: PrintSideSchema,
  placement: PrintPlacementSchema,
  designHeightMm: z.number(),
  priceCents: z.int().nonnegative(),
  layers: z.array(ClothingDesignSummaryLayerSchema),
});
export type ClothingDesignSummaryArea = z.infer<typeof ClothingDesignSummaryAreaSchema>;

export const ClothingDesignSummarySchema = z.object({
  clothingDesignId: z.int().positive(),
  templateName: z.string().nullable(),
  areas: z.array(ClothingDesignSummaryAreaSchema),
});
export type ClothingDesignSummary = z.infer<typeof ClothingDesignSummarySchema>;

export const ClothingDesignDocumentLayerSchema = ClothingDesignLayerSchema.extend({
  foil: ClothingDesignFoilSchema.nullable(),
  logo: z
    .object({
      printLogoId: z.int().positive(),
      name: z.string(),
      kind: PrintLogoKindSchema,
      svgMarkup: z.string().nullable(),
      image: PictureSchema.nullable(),
    })
    .nullable(),
});
export type ClothingDesignDocumentLayer = z.infer<typeof ClothingDesignDocumentLayerSchema>;

export const ClothingDesignDocumentAreaSchema = z.object({
  printAreaId: z.int().positive(),
  name: z.string(),
  side: PrintSideSchema,
  placement: PrintPlacementSchema,
  maxWidthMm: z.int().positive(),
  maxHeightMm: z.int().positive(),
  designHeightMm: z.number(),
  priceCents: z.int().nonnegative(),
  layers: z.array(ClothingDesignDocumentLayerSchema),
});
export type ClothingDesignDocumentArea = z.infer<typeof ClothingDesignDocumentAreaSchema>;

export const ClothingDesignDocumentSchema = z.object({
  clothingDesignId: z.int().positive(),
  templateName: z.string().nullable(),
  printPriceCents: z.int().nonnegative(),
  areas: z.array(ClothingDesignDocumentAreaSchema),
});
export type ClothingDesignDocument = z.infer<typeof ClothingDesignDocumentSchema>;

export const ClothingDesignDocumentResponseSchema = z.object({
  design: ClothingDesignDocumentSchema,
});
export type ClothingDesignDocumentResponse = z.infer<typeof ClothingDesignDocumentResponseSchema>;
