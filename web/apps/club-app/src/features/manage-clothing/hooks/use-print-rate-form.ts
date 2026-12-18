import { useState } from 'react';
import { centsOfEuroText, euroTextOf } from '../price-text';
import { useClothingSettingsChange } from '../print-api';
import { PRINT_RATE_MAX_CENTS, RATE_INVALID } from '../print-copy';

export interface PrintRateForm {
  value: string;
  setValue: (value: string) => void;
  error: string | undefined;
  canSave: boolean;
  saving: boolean;
  save: () => void;
}

export const usePrintRateForm = (heldCents: number): PrintRateForm => {
  const change = useClothingSettingsChange();
  const [value, setValue] = useState(() => euroTextOf(heldCents));
  const cents = centsOfEuroText(value);
  const valid = cents !== null && cents <= PRINT_RATE_MAX_CENTS;

  return {
    value,
    setValue,
    error: valid ? undefined : RATE_INVALID,
    canSave: valid && cents !== heldCents && !change.isPending,
    saving: change.isPending,
    save: () => {
      if (cents !== null && valid) {
        change.mutate(cents);
      }
    },
  };
};
