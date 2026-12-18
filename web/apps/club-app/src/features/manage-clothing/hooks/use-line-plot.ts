import type { LineDesignPlates } from '@/features/clothing/hooks/use-line-design-plates';
import { linePlatesOf } from '@/features/clothing/hooks/use-line-design-plates';
import { useManagedLineDesignQuery, usePlotStepChange } from '../plot-api';
import type { PlotStep } from '../plot-requests';
import type { PlotStepView } from '../plot-view';
import { isWaitingForUnit, plotStepsOf } from '../plot-view';
import type { ManagedClothingOrderLine } from '../schemas';
import type { PlotDownload } from './use-plot-download';
import { usePlotDownload } from './use-plot-download';

export interface LinePlot {
  design: LineDesignPlates;
  steps: readonly PlotStepView[];
  busyStep: PlotStep | null;
  waitsForUnit: boolean;
  mark: (step: PlotStep) => void;
  undo: (step: PlotStep) => void;
  download: PlotDownload;
}

export const useLinePlot = (clothingOrderId: number, line: ManagedClothingOrderLine): LinePlot => {
  const { clothingOrderLineId } = line;
  const design = linePlatesOf(useManagedLineDesignQuery({ clothingOrderId, clothingOrderLineId }));
  const change = usePlotStepChange();
  const download = usePlotDownload({ kind: 'line', clothingOrderLineId });

  return {
    design,
    steps: plotStepsOf(line),
    busyStep: change.isPending ? (change.variables?.step ?? null) : null,
    waitsForUnit: isWaitingForUnit(line),
    mark: (step) => {
      change.mutate({ clothingOrderLineId, step, done: true });
    },
    undo: (step) => {
      change.mutate({ clothingOrderLineId, step, done: false });
    },
    download,
  };
};
