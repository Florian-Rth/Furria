import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { removeColourLabelOf } from '../clothing-hub-copy';
import type { VariantColourRow, VariantsEditor } from '../hooks/use-variants-editor';
import { MATRIX_CELL, MATRIX_LEAD_ROW } from '../hub-sizes';
import { ClothingVariantCell } from './ClothingVariantCell';

interface ClothingVariantColourRowProps {
  row: VariantColourRow;
  editor: VariantsEditor;
}

export const ClothingVariantColourRow: FC<ClothingVariantColourRowProps> = ({ row, editor }) => {
  const removeLabel = removeColourLabelOf(row.name);
  const remove = (): void => {
    editor.removeColour(row.name);
  };
  const removeButton = row.locked ? null : (
    <KkIconButton label={removeLabel} icon="close" size="small" onClick={remove} />
  );
  const cells = row.cells.map((cell) => (
    <Stack key={cell.size} sx={MATRIX_CELL}>
      <ClothingVariantCell
        colourName={row.name}
        size={cell.size}
        state={cell.state}
        onCycle={editor.cycle}
      />
    </Stack>
  ));

  return (
    <Stack direction="row" sx={{ alignItems: 'center', minWidth: 0 }}>
      <Stack direction="row" sx={MATRIX_LEAD_ROW}>
        <KkColourDot colour={row.hex} />
        <KkText variant="body2" clamp={1}>
          {row.name}
        </KkText>
        {removeButton}
      </Stack>
      {cells}
    </Stack>
  );
};
