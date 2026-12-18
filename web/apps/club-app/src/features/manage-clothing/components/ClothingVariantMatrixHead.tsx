import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { MATRIX_CELL, MATRIX_LEAD } from '../hub-sizes';

interface ClothingVariantMatrixHeadProps {
  sizes: readonly string[];
}

export const ClothingVariantMatrixHead: FC<ClothingVariantMatrixHeadProps> = ({ sizes }) => {
  const heads = sizes.map((size) => (
    <KkText key={size} variant="caption" tone="secondary" sx={MATRIX_CELL}>
      {size}
    </KkText>
  ));

  return (
    <Stack direction="row" sx={{ alignItems: 'center', minWidth: 0 }}>
      <Stack sx={MATRIX_LEAD} />
      {heads}
    </Stack>
  );
};
