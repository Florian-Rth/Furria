import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';
import type { PinHeadlineVariant } from '../../../../pin-content';

interface PinHeadlineProps extends PropsWithChildren {
  variant: PinHeadlineVariant;
  level?: 'h1' | 'h2';
  sx?: SxProps<Theme>;
}

const BASE_SX = {
  color: 'text.primary',
  textWrap: 'balance',
  width: 'fit-content',
  maxWidth: '100%',
} as const;

const LEADING_SX = {
  poster: {},
  display: { lineHeight: 1 },
} as const;

export const PinHeadline: FC<PinHeadlineProps> = ({ variant, level = 'h2', sx, children }) => {
  const sxList = Array.isArray(sx) ? sx : [sx];
  const leadingSx = LEADING_SX[variant];

  return (
    <Typography variant={variant} component={level} sx={[BASE_SX, leadingSx, ...sxList]}>
      {children}
    </Typography>
  );
};
