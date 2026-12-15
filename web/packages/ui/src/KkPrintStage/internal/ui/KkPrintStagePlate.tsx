import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import type { KkImageSource } from '../../../image-source';
import { applyScheme, schemeInk } from '../../../internal/scheme-paint';
import type { KkGarmentSide, KkGarmentSilhouette } from '../../../KkGarment/garment-silhouette';
import { garmentPaintOf } from '../../../KkGarment/internal/garment-paint';
import { GARMENT_DRAWINGS } from '../../../KkGarment/internal/garment-shapes';
import { garmentStyleOf } from '../../../KkGarment/internal/garment-style';
import { kkTokens } from '../../../tokens';
import { PRINT_STAGE_UNITS } from '../../print-stage-geometry';

const FIGURE_UNITS = 120;
const VIEW_SHARE = 0.82;
const PLATE_SIDE = PRINT_STAGE_UNITS / VIEW_SHARE;
const PLATE_OFFSET = (PRINT_STAGE_UNITS - PLATE_SIDE) / 2;
const PLATE_RADIUS = PLATE_SIDE * 0.03;
const FIGURE_SCALE = `scale(${PRINT_STAGE_UNITS / FIGURE_UNITS})`;

const platePaint = (theme: Theme): CSSObject => ({
  ...applyScheme(theme, schemeInk(kkTokens.color.light.avatar, kkTokens.color.dark.avatar)),
  fill: 'currentColor',
});

const figurePaint = (theme: Theme): CSSObject => {
  const { palette } = theme.vars ?? theme;

  return { color: palette.text.primary, '--kk-garment-gold': palette.warning.main };
};

interface KkPrintStagePlateProps {
  silhouette: KkGarmentSilhouette;
  colour: string;
  image: KkImageSource | null;
  side: KkGarmentSide;
}

export const KkPrintStagePlate: FC<KkPrintStagePlateProps> = ({
  silhouette,
  colour,
  image,
  side,
}) => {
  const paint = garmentPaintOf(colour);
  const shapes = GARMENT_DRAWINGS[silhouette][side].map((shape) => (
    <path key={`${shape.role}:${shape.d}`} d={shape.d} style={garmentStyleOf(shape, paint)} />
  ));
  const figure =
    image === null ? (
      <Box component="g" transform={FIGURE_SCALE} sx={figurePaint}>
        {shapes}
      </Box>
    ) : (
      <image
        href={image.src}
        width={PRINT_STAGE_UNITS}
        height={PRINT_STAGE_UNITS}
        preserveAspectRatio="xMidYMid meet"
      />
    );

  return (
    <g aria-hidden pointerEvents="none" data-kk-print-stage-plate>
      <Box
        component="rect"
        x={PLATE_OFFSET}
        y={PLATE_OFFSET}
        width={PLATE_SIDE}
        height={PLATE_SIDE}
        rx={PLATE_RADIUS}
        sx={platePaint}
      />
      {figure}
    </g>
  );
};
