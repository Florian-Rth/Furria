import { kkTokens } from '@furria/ui/tokens';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { PinSpec } from '../../../../pin-content';
import { specCaptionOf } from '../../../../pin-spec-caption';

interface PinSpecGridProps {
  specs: readonly PinSpec[];
}

export const PinSpecGrid: FC<PinSpecGridProps> = ({ specs }) => {
  const cells = specs.map((spec) => ({
    key: spec.label,
    value: spec.value,
    caption: specCaptionOf(spec),
  }));

  return (
    <Grid container component="dl" columnSpacing={3} sx={{ m: 0 }}>
      {cells.map((cell) => (
        <Grid
          key={cell.key}
          size={6}
          sx={{ py: { xs: 2.5, md: 3 }, borderTop: kkTokens.line.hair, borderColor: 'divider' }}
        >
          <Stack direction="column-reverse" sx={{ justifyContent: 'flex-end', gap: 0.75 }}>
            <Typography
              variant="caption"
              component="dt"
              sx={{ color: 'text.secondary', textWrap: 'balance' }}
            >
              {cell.caption}
            </Typography>
            <Typography
              component="dd"
              sx={{
                m: 0,
                color: 'text.primary',
                typography: { xs: 'h3', md: 'h2' },
                textWrap: 'balance',
              }}
            >
              {cell.value}
            </Typography>
          </Stack>
        </Grid>
      ))}
    </Grid>
  );
};
