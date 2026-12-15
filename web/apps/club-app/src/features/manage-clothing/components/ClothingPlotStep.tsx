import { KkButton } from '@furria/ui/KkButton';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PLOT_STEP_ACTIONS, PLOT_UNDO, plotStepUndoLabelOf } from '../plot-copy';
import type { PlotStep } from '../plot-requests';
import type { PlotStepView } from '../plot-view';

interface ClothingPlotStepProps {
  view: PlotStepView;
  busy: boolean;
  onMark: (step: PlotStep) => void;
  onUndo: (step: PlotStep) => void;
}

export const ClothingPlotStep: FC<ClothingPlotStepProps> = ({ view, busy, onMark, onUndo }) => {
  const mark = (): void => {
    onMark(view.step);
  };
  const undo = (): void => {
    onUndo(view.step);
  };

  if (view.doneLine === null) {
    return (
      <KkButton
        variant="outlined"
        size="small"
        disabled={!view.canMark}
        loading={busy}
        onClick={mark}
      >
        {PLOT_STEP_ACTIONS[view.step]}
      </KkButton>
    );
  }

  const undoButton = view.canUndo ? (
    <KkButton
      variant="text"
      size="small"
      loading={busy}
      onClick={undo}
      ariaLabel={plotStepUndoLabelOf(view.step)}
    >
      {PLOT_UNDO}
    </KkButton>
  ) : null;

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, minWidth: 0 }}>
      <KkText variant="caption" tone="secondary">
        {view.doneLine}
      </KkText>
      {undoButton}
    </Stack>
  );
};
