import { useState } from 'react';
import { newRequestKey } from '@/features/clothing/request-key';
import { useClothingPayment } from '../api';
import { centsOfEuroText, euroTextOf } from '../price-text';

export interface CashBox {
  open: boolean;
  start: () => void;
  stop: () => void;
  text: string;
  setText: (text: string) => void;
  invalid: boolean;
  canBook: boolean;
  booking: boolean;
  book: () => void;
}

export const useCashBox = (clothingOrderId: number, owedCents: number): CashBox => {
  const payment = useClothingPayment();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [requestKey, setRequestKey] = useState(newRequestKey);
  const cents = centsOfEuroText(text);
  const valid = cents !== null && cents > 0 && cents <= owedCents;

  return {
    open,
    start: () => {
      setText(euroTextOf(owedCents));
      setRequestKey(newRequestKey());
      setOpen(true);
    },
    stop: () => {
      setOpen(false);
    },
    text,
    setText,
    invalid: text.trim() !== '' && !valid,
    canBook: valid && !payment.isPending,
    booking: payment.isPending,
    book: () => {
      if (cents === null || !valid) {
        return;
      }
      payment.mutate(
        { clothingOrderId, amountCents: cents, requestKey },
        {
          onSuccess: () => {
            setOpen(false);
          },
        },
      );
    },
  };
};
