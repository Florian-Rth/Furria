import { KkButton } from '@furria/ui/KkButton';
import { KkPriceField } from '@furria/ui/KkPriceField';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { SAVE_LABEL } from '../clothing-hub-copy';
import { usePrintRateForm } from '../hooks/use-print-rate-form';
import { RATE_FIELD_HINT, RATE_FIELD_LABEL } from '../print-copy';

interface ClothingPrintRateFormProps {
  heldCents: number;
}

export const ClothingPrintRateForm: FC<ClothingPrintRateFormProps> = ({ heldCents }) => {
  const form = usePrintRateForm(heldCents);
  const helper = form.error ?? RATE_FIELD_HINT;

  return (
    <Stack sx={{ gap: 2, minWidth: 0 }}>
      <KkPriceField
        name="print-rate"
        label={RATE_FIELD_LABEL}
        value={form.value}
        onChange={form.setValue}
        error={form.error !== undefined}
        helperText={helper}
      />
      <KkButton
        variant="contained"
        disabled={!form.canSave}
        loading={form.saving}
        onClick={form.save}
      >
        {SAVE_LABEL}
      </KkButton>
    </Stack>
  );
};
