import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { PRINT_STAGE_UNITS } from '../../print-stage-geometry';

const VIEW_BOX = `0 0 ${PRINT_STAGE_UNITS} ${PRINT_STAGE_UNITS}`;

interface KkPrintStageOverlayProps extends PropsWithChildren {
  label: string;
  editable?: boolean;
}

export const KkPrintStageOverlay: FC<KkPrintStageOverlayProps> = ({
  label,
  editable = false,
  children,
}) => (
  <Box
    component="svg"
    viewBox={VIEW_BOX}
    preserveAspectRatio="none"
    role="group"
    aria-label={label}
    data-kk-print-stage-overlay
    sx={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      overflow: 'visible',
      touchAction: editable ? 'none' : 'auto',
      userSelect: 'none',
    }}
  >
    {children}
  </Box>
);
