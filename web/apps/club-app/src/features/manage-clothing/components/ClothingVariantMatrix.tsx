import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { COLOURS_LABEL } from '../clothing-hub-copy';
import type { VariantsEditor } from '../hooks/use-variants-editor';
import { MATRIX_SCROLL } from '../hub-sizes';
import { ClothingVariantColourRow } from './ClothingVariantColourRow';
import { ClothingVariantMatrixHead } from './ClothingVariantMatrixHead';

interface ClothingVariantMatrixProps {
  editor: VariantsEditor;
}

export const ClothingVariantMatrix: FC<ClothingVariantMatrixProps> = ({ editor }) => {
  if (editor.colourRows.length === 0) {
    return null;
  }

  const rows = editor.colourRows.map((row) => (
    <ClothingVariantColourRow key={row.name} row={row} editor={editor} />
  ));

  return (
    <Stack sx={{ minWidth: 0, gap: 0.5 }}>
      <KkText variant="subtitle2">{COLOURS_LABEL}</KkText>
      <Stack sx={MATRIX_SCROLL}>
        <Stack sx={{ minWidth: 'max-content', gap: 0.5 }}>
          <ClothingVariantMatrixHead sizes={editor.sizes} />
          {rows}
        </Stack>
      </Stack>
    </Stack>
  );
};
