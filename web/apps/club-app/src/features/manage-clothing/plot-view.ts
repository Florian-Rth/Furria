import { designTextsOfSummary } from '@/features/clothing/design-plates';
import { designLineOf } from '@/features/clothing/template-copy';
import { euroOf, momentOf } from './clothing-hub-copy';
import { PLOT_STEP_DONE } from './plot-copy';
import type { PlotStep } from './plot-requests';
import type { ManagedClothingOrder, ManagedClothingOrderLine } from './schemas';

export interface PlotStepView {
  step: PlotStep;
  doneLine: string | null;
  canMark: boolean;
  canUndo: boolean;
}

const doneLineOf = (step: PlotStep, at: string | null): string | null =>
  at === null ? null : `${PLOT_STEP_DONE[step]} ${momentOf(at)}`;

export const plotStepsOf = (line: ManagedClothingOrderLine): PlotStepView[] => {
  const open = line.state === 'open';

  const steps: PlotStepView[] = [
    {
      step: 'plotStarted',
      doneLine: doneLineOf('plotStarted', line.plotStartedAt),
      canMark: open && line.plotStartedAt === null,
      canUndo: open && line.plotStartedAt !== null && line.printedAt === null,
    },
    {
      step: 'printed',
      doneLine: doneLineOf('printed', line.printedAt),
      canMark: open && line.printedAt === null && line.supply === 'stock',
      canUndo: open && line.printedAt !== null,
    },
  ];

  return steps.filter((view) => open || view.doneLine !== null);
};

export const isWaitingForUnit = (line: ManagedClothingOrderLine): boolean =>
  line.state === 'open' && line.printedAt === null && line.supply !== 'stock';

export const managedDesignLineOf = (line: ManagedClothingOrderLine): string | null =>
  line.design === null
    ? null
    : designLineOf(
        line.design.templateName,
        designTextsOfSummary(line.design),
        euroOf(line.printPriceCents),
      );

export const hasOpenDesignedLine = (order: ManagedClothingOrder): boolean =>
  order.lines.some((line) => line.design !== null && line.state === 'open');
