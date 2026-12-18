import { KkAlert } from '@furria/ui/KkAlert';
import { KkPanel } from '@furria/ui/KkPanel';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { ClothingCartPage } from '../hooks/use-clothing-cart-page';
import { ClothingCartLine } from './ClothingCartLine';
import { ClothingCartSummary } from './ClothingCartSummary';

const COLUMN = { xs: 12, md: 8, lg: 6 } as const;
const COLUMN_OFFSET = { md: 2, lg: 3 } as const;

interface ClothingCartBodyProps {
  page: ClothingCartPage;
}

export const ClothingCartBody: FC<ClothingCartBodyProps> = ({ page }) => {
  const lines = page.rows.map((row) => (
    <ClothingCartLine
      key={row.lineKey}
      row={row}
      disabled={page.busy}
      onQuantity={page.setQuantity}
      onRemove={page.remove}
      onRedesign={page.redesign}
    />
  ));

  const refusal = page.refusal === null ? null : <KkAlert>{page.refusal}</KkAlert>;

  return (
    <Grid container>
      <Grid size={COLUMN} offset={COLUMN_OFFSET}>
        <Stack sx={{ gap: 2 }}>
          {refusal}
          <KkPanel variant="list">{lines}</KkPanel>
          <ClothingCartSummary units={page.units} total={page.total} payment={page.payment} />
        </Stack>
      </Grid>
    </Grid>
  );
};
