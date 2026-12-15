import type { KkSx } from '@furria/ui/kk-sx';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { DesignPlate } from '../design-plates';
import { ClothingDesignPlate } from './ClothingDesignPlate';

interface ClothingDesignPlatesProps {
  plates: readonly DesignPlate[];
  fabric: string;
  sx?: KkSx;
}

export const ClothingDesignPlates: FC<ClothingDesignPlatesProps> = ({ plates, fabric, sx }) => {
  const shown = plates.map((plate) => (
    <ClothingDesignPlate key={plate.key} plate={plate} fabric={fabric} />
  ));

  return (
    <Stack
      direction="row"
      sx={[{ gap: 1.25, flexWrap: 'wrap', minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {shown}
    </Stack>
  );
};
