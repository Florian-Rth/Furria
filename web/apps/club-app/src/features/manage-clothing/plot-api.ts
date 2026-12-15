import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import type { ClothingDesignDocumentResponse } from '@/features/clothing/design-schemas';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import { failureNoticeOf } from './api';
import { PLOT_STEP_NOTICES } from './plot-copy';
import type { ClothingLineRef, PlotStepChange } from './plot-requests';
import { requestManagedLineDesign, requestPlotStepChange } from './plot-requests';

export const useManagedLineDesignQuery = (
  ref: ClothingLineRef,
): UseQueryResult<ClothingDesignDocumentResponse, Error> =>
  useQuery({
    queryKey: queryKeys.managedClothingLineDesign(ref.clothingOrderLineId),
    queryFn: () =>
      withFreshAccessToken((accessToken) => requestManagedLineDesign(ref, accessToken)),
  });

export const usePlotStepChange = (): UseMutationResult<void, Error, PlotStepChange> =>
  useApiMutation({
    request: requestPlotStepChange,
    changes: ['clothingOrder', 'clothingStock'],
    notice: {
      failure: failureNoticeOf,
      success: (change) => PLOT_STEP_NOTICES[change.step][change.done ? 'done' : 'undone'],
    },
  });
