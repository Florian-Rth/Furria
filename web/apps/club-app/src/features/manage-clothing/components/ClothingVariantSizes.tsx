import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { SIZES_LABEL } from '../clothing-hub-copy';
import type { VariantsEditor } from '../hooks/use-variants-editor';
import { ClothingVariantSizeRow } from './ClothingVariantSizeRow';

interface ClothingVariantSizesProps {
  editor: VariantsEditor;
}

export const ClothingVariantSizes: FC<ClothingVariantSizesProps> = ({ editor }) => {
  if (editor.sizeRows.length === 0) {
    return null;
  }

  const rows = editor.sizeRows.map((row) => (
    <ClothingVariantSizeRow key={row.size} row={row} editor={editor} />
  ));

  return (
    <Stack sx={{ minWidth: 0, gap: 1 }}>
      <KkText variant="subtitle2">{SIZES_LABEL}</KkText>
      {rows}
    </Stack>
  );
};
