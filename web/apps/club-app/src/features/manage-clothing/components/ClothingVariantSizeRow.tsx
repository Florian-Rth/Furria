import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkPriceField } from '@furria/ui/KkPriceField';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { removeSizeLabelOf, SURCHARGE_LABEL } from '../clothing-hub-copy';
import type { VariantSizeRow, VariantsEditor } from '../hooks/use-variants-editor';
import { SIZE_LEAD } from '../hub-sizes';

interface ClothingVariantSizeRowProps {
  row: VariantSizeRow;
  editor: VariantsEditor;
}

export const ClothingVariantSizeRow: FC<ClothingVariantSizeRowProps> = ({ row, editor }) => {
  const fieldName = `surcharge-${row.size}`;
  const setText = (text: string): void => {
    editor.setSurcharge(row.size, text);
  };
  const removeLabel = removeSizeLabelOf(row.size);
  const remove = (): void => {
    editor.removeSize(row.size);
  };
  const removeButton = row.locked ? null : (
    <KkIconButton label={removeLabel} icon="close" size="small" onClick={remove} />
  );

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
      <KkText variant="subtitle2" sx={SIZE_LEAD}>
        {row.size}
      </KkText>
      <KkPriceField
        name={fieldName}
        label={SURCHARGE_LABEL}
        value={row.surchargeText}
        onChange={setText}
        error={row.surchargeInvalid}
        sx={{ flex: 1 }}
      />
      {removeButton}
    </Stack>
  );
};
