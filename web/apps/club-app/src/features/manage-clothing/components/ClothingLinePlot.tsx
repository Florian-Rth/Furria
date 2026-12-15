import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { ClothingLineDesignPreview } from '@/features/clothing/components/ClothingLineDesignPreview';
import { useLinePlot } from '../hooks/use-line-plot';
import { PLOT_FILES_LINE, PRINTED_NEEDS_UNIT } from '../plot-copy';
import type { ManagedClothingOrderLine } from '../schemas';
import { ClothingPlotStep } from './ClothingPlotStep';

const ZIP_ICON = <KkIcon name="zip" size="small" />;

interface ClothingLinePlotProps {
  clothingOrderId: number;
  line: ManagedClothingOrderLine;
}

export const ClothingLinePlot: FC<ClothingLinePlotProps> = ({ clothingOrderId, line }) => {
  const plot = useLinePlot(clothingOrderId, line);
  const steps = plot.steps.map((view) => (
    <ClothingPlotStep
      key={view.step}
      view={view}
      busy={plot.busyStep === view.step}
      onMark={plot.mark}
      onUndo={plot.undo}
    />
  ));
  const unitHint = plot.waitsForUnit ? (
    <KkText variant="caption" tone="secondary">
      {PRINTED_NEEDS_UNIT}
    </KkText>
  ) : null;

  return (
    <Stack data-clothing-line-plot sx={{ gap: 1, minWidth: 0 }}>
      <ClothingLineDesignPreview design={plot.design} fabric={line.colourHex} />
      <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 1, minWidth: 0 }}>
        {steps}
        <KkButton
          variant="text"
          size="small"
          startIcon={ZIP_ICON}
          loading={plot.download.busy}
          onClick={plot.download.start}
        >
          {PLOT_FILES_LINE}
        </KkButton>
      </Stack>
      {unitHint}
    </Stack>
  );
};
