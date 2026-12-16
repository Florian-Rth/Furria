import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

const TEXT_SX = {
  color: 'text.primary',
  typography: { xs: 'h2', md: 'display' },
  lineHeight: 1,
} as const;

interface PinStaccatoProps extends PropsWithChildren {
  sx?: SxProps<Theme>;
}

export const PinStaccato: FC<PinStaccatoProps> = ({ sx, children }) => {
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Stack sx={[{ gap: 1.5, width: 'fit-content' }, ...sxList]}>
      <Box
        aria-hidden
        sx={(theme) => ({
          width: theme.spacing(5),
          height: kkTokens.line.hair,
          bgcolor: 'var(--mui-palette-error-main)',
        })}
      />
      <Typography variant="h2" component="p" sx={TEXT_SX}>
        {children}
      </Typography>
    </Stack>
  );
};
