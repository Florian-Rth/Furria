import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';
import type { PinHeadlineVariant } from '../../../../pin-content';
import { PIN_GOLD } from '../../../../pin-palette';

interface PinHeadlineProps extends PropsWithChildren {
  variant: PinHeadlineVariant;
  level?: 'h1' | 'h2';
  shimmer?: boolean;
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

const SHIMMER_SX = {
  color: 'transparent',
  backgroundImage: `linear-gradient(100deg, var(--mui-palette-text-primary) 0%, var(--mui-palette-text-primary) 38%, ${PIN_GOLD} 50%, var(--mui-palette-text-primary) 62%, var(--mui-palette-text-primary) 100%)`,
  backgroundSize: '300% 100%',
  backgroundPosition: '100% 0',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  '@keyframes pin-headline-shimmer': {
    '0%, 55%': { backgroundPosition: '100% 0' },
    '100%': { backgroundPosition: '0% 0' },
  },
  animation: 'pin-headline-shimmer 7s ease-in-out 3.2s infinite',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

const PLAIN_SX = {} as const;

export const PinHeadline: FC<PinHeadlineProps> = ({
  variant,
  level = 'h2',
  shimmer = false,
  sx,
  children,
}) => {
  const sxList = Array.isArray(sx) ? sx : [sx];
  const leadingSx = LEADING_SX[variant];
  const shimmerSx = shimmer ? SHIMMER_SX : PLAIN_SX;

  return (
    <Typography variant={variant} component={level} sx={[BASE_SX, leadingSx, shimmerSx, ...sxList]}>
      {children}
    </Typography>
  );
};
