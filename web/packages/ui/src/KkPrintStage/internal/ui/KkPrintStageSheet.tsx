import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import type { KkPrintRect } from '../../print-stage-geometry';
import { PRINT_STAGE_UNITS } from '../../print-stage-geometry';

const edgePaint = (theme: Theme): CSSObject => ({
  stroke: (theme.vars ?? theme).palette.text.secondary,
  strokeWidth: 1,
});

interface KkPrintStageSheetProps {
  rect: KkPrintRect;
  colour: string;
}

export const KkPrintStageSheet: FC<KkPrintStageSheetProps> = ({ rect, colour }) => (
  <Box
    component="rect"
    x={rect.left * PRINT_STAGE_UNITS}
    y={rect.top * PRINT_STAGE_UNITS}
    width={rect.width * PRINT_STAGE_UNITS}
    height={rect.height * PRINT_STAGE_UNITS}
    fill={colour}
    vectorEffect="non-scaling-stroke"
    pointerEvents="none"
    aria-hidden
    data-kk-print-stage-sheet
    sx={edgePaint}
  />
);
