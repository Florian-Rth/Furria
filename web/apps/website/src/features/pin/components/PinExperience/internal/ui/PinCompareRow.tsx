import { kkTokens } from '@furria/ui/tokens';
import Grid from '@mui/material/Grid';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { PinCompareColumn } from '../../../../pin-content';

interface PinCompareRowProps {
  columns: readonly PinCompareColumn[];
  sx?: SxProps<Theme>;
}

export const PinCompareRow: FC<PinCompareRowProps> = ({ columns, sx }) => {
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Grid container columnSpacing={3} sx={[{ width: '100%' }, ...sxList]}>
      {columns.map((column) => (
        <Grid
          key={column.figure}
          size={6}
          sx={{
            textAlign: 'left',
            '& + &': { borderLeft: kkTokens.line.hair, borderColor: 'divider', pl: 3 },
          }}
        >
          <Typography variant="display" component="p" sx={{ color: 'text.primary' }}>
            {column.figure}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {column.label}
          </Typography>
        </Grid>
      ))}
    </Grid>
  );
};
