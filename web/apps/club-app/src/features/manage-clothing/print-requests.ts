import type { JsonBody } from '@furria/api-client';
import type {
  PlotFoilMaterial,
  PlotFont,
  PrintElement,
  PrintPlacement,
  PrintSide,
} from '@/features/clothing/print-schemas';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type {
  ClothingSettings,
  CreatedPlotFoil,
  CreatedPrintTemplate,
  ManagedPlotFoils,
  ManagedPrintTemplates,
} from './print-schemas';
import {
  ClothingSettingsSchema,
  CreatedPlotFoilSchema,
  CreatedPrintTemplateSchema,
  ManagedPlotFoilsSchema,
  ManagedPrintTemplatesSchema,
} from './print-schemas';

const BASE = '/api/manage/clothing';

export const requestClothingSettings = (accessToken: string): Promise<ClothingSettings> =>
  apiFetch(`${BASE}/settings`, { schema: ClothingSettingsSchema, accessToken });

export const requestClothingSettingsChange = (
  printRateCentsPerCm: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/settings`, {
    method: 'PUT',
    body: { printRateCentsPerCm },
    schema: NoContentSchema,
    accessToken,
  });

export interface PlotFoilFields {
  name: string;
  colourHex: string;
  material: PlotFoilMaterial;
  isInStock: boolean;
  sortOrder: number;
}

export interface PlotFoilChange {
  plotFoilId: number;
  fields: PlotFoilFields;
}

export const requestPlotFoils = (accessToken: string): Promise<ManagedPlotFoils> =>
  apiFetch(`${BASE}/foils`, { schema: ManagedPlotFoilsSchema, accessToken });

export const requestPlotFoilCreation = (
  fields: PlotFoilFields,
  accessToken: string,
): Promise<CreatedPlotFoil> =>
  apiFetch(`${BASE}/foils`, {
    method: 'POST',
    body: { ...fields },
    schema: CreatedPlotFoilSchema,
    accessToken,
  });

export const requestPlotFoilChange = (change: PlotFoilChange, accessToken: string): Promise<void> =>
  apiFetch(`${BASE}/foils/${change.plotFoilId}`, {
    method: 'PUT',
    body: { ...change.fields },
    schema: NoContentSchema,
    accessToken,
  });

export const requestPlotFoilRemoval = (plotFoilId: number, accessToken: string): Promise<void> =>
  apiFetch(`${BASE}/foils/${plotFoilId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

export const requestPlotFoilRestore = (plotFoilId: number, accessToken: string): Promise<void> =>
  apiFetch(`${BASE}/foils/${plotFoilId}/restore`, {
    method: 'POST',
    schema: NoContentSchema,
    accessToken,
  });

export interface PrintTemplateSlotFields {
  placement: PrintPlacement;
  element: PrintElement;
  maxChars: number | null;
  fontKey: PlotFont | null;
  plotFoilId: number;
  textHeightMm: number | null;
}

export interface PrintTemplateFields {
  name: string;
  sortOrder: number;
  isActive: boolean;
  slots: readonly PrintTemplateSlotFields[];
}

export interface PrintTemplateChange {
  printTemplateId: number;
  fields: PrintTemplateFields;
}

const templateBodyOf = (fields: PrintTemplateFields): JsonBody => ({
  name: fields.name,
  sortOrder: fields.sortOrder,
  isActive: fields.isActive,
  slots: fields.slots.map((slot) => ({ ...slot })),
});

export const requestPrintTemplates = (accessToken: string): Promise<ManagedPrintTemplates> =>
  apiFetch(`${BASE}/templates`, { schema: ManagedPrintTemplatesSchema, accessToken });

export const requestPrintTemplateCreation = (
  fields: PrintTemplateFields,
  accessToken: string,
): Promise<CreatedPrintTemplate> =>
  apiFetch(`${BASE}/templates`, {
    method: 'POST',
    body: templateBodyOf(fields),
    schema: CreatedPrintTemplateSchema,
    accessToken,
  });

export const requestPrintTemplateChange = (
  change: PrintTemplateChange,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/templates/${change.printTemplateId}`, {
    method: 'PUT',
    body: templateBodyOf(change.fields),
    schema: NoContentSchema,
    accessToken,
  });

export const requestPrintTemplateRemoval = (
  printTemplateId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${BASE}/templates/${printTemplateId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

export interface PrintAreaFields {
  name: string;
  side: PrintSide;
  placement: PrintPlacement;
  rectLeft: number;
  rectTop: number;
  rectWidth: number;
  rectHeight: number;
  maxWidthMm: number;
  maxHeightMm: number;
}

export interface PrintAreasBody {
  clothingArticleId: number;
  areas: readonly PrintAreaFields[];
}

export const requestPrintAreas = (body: PrintAreasBody, accessToken: string): Promise<void> =>
  apiFetch(`${BASE}/articles/${body.clothingArticleId}/print-areas`, {
    method: 'PUT',
    body: { areas: body.areas.map((area) => ({ ...area })) },
    schema: NoContentSchema,
    accessToken,
  });
