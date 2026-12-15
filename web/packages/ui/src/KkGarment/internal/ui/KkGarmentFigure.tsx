import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import type { KkSx } from '../../../kk-sx';
import type { KkGarmentSide, KkGarmentSilhouette } from '../../garment-silhouette';
import { garmentPaintOf } from '../garment-paint';
import { GARMENT_DRAWINGS } from '../garment-shapes';
import { garmentStyleOf } from '../garment-style';

const VIEW_BOX = '0 0 120 120';

const figurePaint = (theme: Theme): CSSObject => {
  const { palette } = theme.vars ?? theme;

  return {
    display: 'block',
    width: '100%',
    height: '100%',
    color: palette.text.primary,
    '--kk-garment-gold': palette.warning.main,
  };
};

interface KkGarmentFigureProps {
  silhouette: KkGarmentSilhouette;
  colour: string;
  label: string;
  side?: KkGarmentSide;
  sx?: KkSx;
}

export const KkGarmentFigure: FC<KkGarmentFigureProps> = ({
  silhouette,
  colour,
  label,
  side = 'front',
  sx,
}) => {
  const paint = garmentPaintOf(colour);
  const shapes = GARMENT_DRAWINGS[silhouette][side].map((shape) => (
    <path key={`${shape.role}:${shape.d}`} d={shape.d} style={garmentStyleOf(shape, paint)} />
  ));

  return (
    <Box
      component="svg"
      viewBox={VIEW_BOX}
      role="img"
      aria-label={label}
      data-kk-garment-figure={silhouette}
      sx={[figurePaint, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {shapes}
    </Box>
  );
};
