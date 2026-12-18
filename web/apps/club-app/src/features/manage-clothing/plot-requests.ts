import { ApiError, failureOfResponse } from '@furria/api-client';
import type { ClothingDesignDocumentResponse } from '@/features/clothing/design-schemas';
import { ClothingDesignDocumentResponseSchema } from '@/features/clothing/design-schemas';
import { apiFetch, apiUrlOf } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import { plotFileNameOf } from './plot-file-name';

const BASE = '/api/manage/clothing';
const ZIP_TYPE = 'application/zip';

export interface ClothingLineRef {
  clothingOrderId: number;
  clothingOrderLineId: number;
}

export type PlotStep = 'plotStarted' | 'printed';

export interface PlotStepChange {
  clothingOrderLineId: number;
  step: PlotStep;
  done: boolean;
}

const STEP_PATHS: Record<PlotStep, string> = {
  plotStarted: 'plot-started',
  printed: 'printed',
};

export const requestManagedLineDesign = (
  ref: ClothingLineRef,
  accessToken: string,
): Promise<ClothingDesignDocumentResponse> =>
  apiFetch(`${BASE}/orders/${ref.clothingOrderId}/lines/${ref.clothingOrderLineId}/design`, {
    schema: ClothingDesignDocumentResponseSchema,
    accessToken,
  });

export const requestPlotStepChange = (change: PlotStepChange, accessToken: string): Promise<void> =>
  apiFetch(`${BASE}/order-lines/${change.clothingOrderLineId}/${STEP_PATHS[change.step]}`, {
    method: change.done ? 'POST' : 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

export type PlotBundle =
  | { kind: 'line'; clothingOrderLineId: number }
  | { kind: 'order'; clothingOrderId: number }
  | { kind: 'batch'; clothingBatchId: number };

const bundlePathOf = (bundle: PlotBundle): string => {
  switch (bundle.kind) {
    case 'line':
      return `${BASE}/order-lines/${bundle.clothingOrderLineId}/plot-files`;
    case 'order':
      return `${BASE}/orders/${bundle.clothingOrderId}/plot-files`;
    case 'batch':
      return `${BASE}/batches/${bundle.clothingBatchId}/plot-files`;
  }
};

const fallbackNameOf = (bundle: PlotBundle): string => {
  switch (bundle.kind) {
    case 'line':
      return `plot-line-${bundle.clothingOrderLineId}.zip`;
    case 'order':
      return `plot-order-${bundle.clothingOrderId}.zip`;
    case 'batch':
      return `plot-batch-${bundle.clothingBatchId}.zip`;
  }
};

export const requestPlotFiles = async (bundle: PlotBundle, accessToken: string): Promise<File> => {
  let response: Response;
  try {
    response = await fetch(apiUrlOf(bundlePathOf(bundle)), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    });
  } catch {
    throw new ApiError({ kind: 'unreachable' });
  }
  if (!response.ok) {
    throw new ApiError(await failureOfResponse(response));
  }
  const name = plotFileNameOf(response.headers.get('content-disposition'), fallbackNameOf(bundle));

  return new File([await response.blob()], name, { type: ZIP_TYPE });
};
