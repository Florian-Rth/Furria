import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { ElementType, FC, PropsWithChildren } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import type { KkSx } from '../../../kk-sx';
import { kkTokens } from '../../../tokens';

const rootPaint = (theme: Theme): CSSObject => ({
  minWidth: 0,
  gap: theme.spacing(1.125),
  color: 'inherit',
  textDecoration: 'none',
  borderRadius: `${kkTokens.radius.base}px`,
  ...focusRing(theme),
  '@media (hover: hover)': {
    '&:hover [data-kk-garment]': { filter: 'brightness(0.97)' },
  },
});

interface KkProductCardRootProps extends PropsWithChildren {
  component?: ElementType;
  to?: string;
  params?: Record<string, string>;
  sx?: KkSx;
}

export const KkProductCardRoot: FC<KkProductCardRootProps> = ({
  component,
  to,
  params,
  sx,
  children,
}) => {
  const routeProps = component === undefined ? {} : { component, to, params };

  return (
    <Stack
      {...routeProps}
      data-kk-product-card
      sx={[rootPaint, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {children}
    </Stack>
  );
};
