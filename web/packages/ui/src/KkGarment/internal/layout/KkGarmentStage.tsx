import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC, PropsWithChildren } from 'react';
import { applyScheme, schemeFill } from '../../../internal/scheme-paint';
import type { KkSx } from '../../../kk-sx';
import { kkTokens } from '../../../tokens';

const stageSurface = schemeFill(kkTokens.color.light.avatar, kkTokens.color.dark.avatar);

const stagePaint = (theme: Theme): CSSObject => ({
  ...applyScheme(theme, stageSurface),
  position: 'relative',
  width: '100%',
  aspectRatio: '1 / 1',
  borderRadius: `${kkTokens.radius.base}px`,
  display: 'grid',
  placeItems: 'center',
});

interface KkGarmentStageProps extends PropsWithChildren {
  sx?: KkSx;
}

export const KkGarmentStage: FC<KkGarmentStageProps> = ({ sx, children }) => (
  <Box data-kk-garment sx={[stagePaint, ...(Array.isArray(sx) ? sx : [sx])]}>
    {children}
  </Box>
);
