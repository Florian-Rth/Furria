import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import type { DomainChange } from '@/lib/query/reads';
import { queryKeys } from '@/lib/query/reads';
import { failureNoticeOf } from './api';
import {
  FOIL_REMOVED_NOTICE,
  FOIL_RESTORED_NOTICE,
  PRINT_SAVED_NOTICE,
  TEMPLATE_REMOVED_NOTICE,
} from './print-copy';
import type {
  PlotFoilChange,
  PlotFoilFields,
  PrintAreasBody,
  PrintTemplateChange,
  PrintTemplateFields,
} from './print-requests';
import {
  requestClothingSettings,
  requestClothingSettingsChange,
  requestPlotFoilChange,
  requestPlotFoilCreation,
  requestPlotFoilRemoval,
  requestPlotFoilRestore,
  requestPlotFoils,
  requestPrintAreas,
  requestPrintTemplateChange,
  requestPrintTemplateCreation,
  requestPrintTemplateRemoval,
  requestPrintTemplates,
} from './print-requests';
import type {
  ClothingSettings,
  CreatedPlotFoil,
  CreatedPrintTemplate,
  ManagedPlotFoils,
  ManagedPrintTemplates,
} from './print-schemas';

const PRINT_CHANGES: readonly DomainChange[] = ['clothingPersonalisation', 'clothingCatalogue'];
const FAILURE = { failure: failureNoticeOf };

export const useClothingSettingsQuery = (
  enabled: boolean,
): UseQueryResult<ClothingSettings, Error> =>
  useQuery({
    queryKey: queryKeys.clothingSettings,
    queryFn: () => withFreshAccessToken(requestClothingSettings),
    enabled,
  });

export const usePlotFoilsQuery = (enabled: boolean): UseQueryResult<ManagedPlotFoils, Error> =>
  useQuery({
    queryKey: queryKeys.plotFoils,
    queryFn: () => withFreshAccessToken(requestPlotFoils),
    enabled,
  });

export const usePrintTemplatesQuery = (
  enabled: boolean,
): UseQueryResult<ManagedPrintTemplates, Error> =>
  useQuery({
    queryKey: queryKeys.printTemplates,
    queryFn: () => withFreshAccessToken(requestPrintTemplates),
    enabled,
  });

export const useClothingSettingsChange = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestClothingSettingsChange,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => PRINT_SAVED_NOTICE },
  });

export const usePlotFoilCreation = (): UseMutationResult<CreatedPlotFoil, Error, PlotFoilFields> =>
  useApiMutation({
    request: requestPlotFoilCreation,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => PRINT_SAVED_NOTICE },
  });

export const usePlotFoilChange = (): UseMutationResult<void, Error, PlotFoilChange> =>
  useApiMutation({
    request: requestPlotFoilChange,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => PRINT_SAVED_NOTICE },
  });

export const usePlotFoilRemoval = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestPlotFoilRemoval,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => FOIL_REMOVED_NOTICE },
  });

export const usePlotFoilRestore = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestPlotFoilRestore,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => FOIL_RESTORED_NOTICE },
  });

export const usePrintTemplateCreation = (): UseMutationResult<
  CreatedPrintTemplate,
  Error,
  PrintTemplateFields
> =>
  useApiMutation({
    request: requestPrintTemplateCreation,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => PRINT_SAVED_NOTICE },
  });

export const usePrintTemplateChange = (): UseMutationResult<void, Error, PrintTemplateChange> =>
  useApiMutation({
    request: requestPrintTemplateChange,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => PRINT_SAVED_NOTICE },
  });

export const usePrintTemplateRemoval = (): UseMutationResult<void, Error, number> =>
  useApiMutation({
    request: requestPrintTemplateRemoval,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => TEMPLATE_REMOVED_NOTICE },
  });

export const usePrintAreasSave = (): UseMutationResult<void, Error, PrintAreasBody> =>
  useApiMutation({
    request: requestPrintAreas,
    changes: PRINT_CHANGES,
    notice: { ...FAILURE, success: () => PRINT_SAVED_NOTICE },
  });
