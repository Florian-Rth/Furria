import { KkSeverityGlyph } from '@furria/ui/KkSeverityGlyph';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { DragReadout } from '../hooks/use-planner-drag';
import { toReadout } from '../planner-copy';

interface PlannerDragReadoutViewProps {
  readout: DragReadout;
}

export const PlannerDragReadoutView: FC<PlannerDragReadoutViewProps> = ({ readout }) => {
  const severity = readout.conflicts === 0 ? 'met' : 'conflict';
  const text = toReadout(readout.conflicts);

  return (
    <Stack
      direction="row"
      component="span"
      role="status"
      data-kk-drag-readout={severity}
      sx={{ alignItems: 'center', gap: 0.5 }}
    >
      <KkSeverityGlyph state={severity} />
      {text}
    </Stack>
  );
};
