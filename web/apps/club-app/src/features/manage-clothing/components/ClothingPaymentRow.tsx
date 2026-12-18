import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkLineItem } from '@furria/ui/KkLineItem';
import type { FC } from 'react';
import { useState } from 'react';
import { useClothingPaymentUndo } from '../api';
import {
  CASH_ACTION,
  euroOf,
  paymentLineOf,
  UNDO_CONFIRM,
  UNDO_LABEL,
  UNDONE_WORD,
} from '../clothing-hub-copy';
import type { ClothingPayment } from '../schemas';

const NO_FACTS: readonly [] = [];
const SEPARATOR = ' · ';

interface ClothingPaymentRowProps {
  payment: ClothingPayment;
}

export const ClothingPaymentRow: FC<ClothingPaymentRowProps> = ({ payment }) => {
  const undo = useClothingPaymentUndo();
  const [asking, setAsking] = useState(false);
  const undone = payment.undoneAt !== null;
  const bookedLine = paymentLineOf(payment.bookedAt, payment.bookedBy);
  const meta = undone ? [bookedLine, UNDONE_WORD].join(SEPARATOR) : bookedLine;
  const amount = euroOf(payment.amountCents);
  const ask = (): void => {
    setAsking(true);
  };
  const close = (): void => {
    setAsking(false);
  };
  const commit = (): void => {
    setAsking(false);
    undo.mutate(payment.clothingPaymentId);
  };
  const undoButton = undone ? null : (
    <KkIconButton
      label={UNDO_LABEL}
      icon="undo"
      size="small"
      disabled={undo.isPending}
      onClick={ask}
    />
  );

  return (
    <KkLineItem dimmed={undone}>
      <KkLineItem.Body>
        <KkLineItem.Head>
          <KkLineItem.Title>{CASH_ACTION}</KkLineItem.Title>
          <KkLineItem.Price>{amount}</KkLineItem.Price>
        </KkLineItem.Head>
        <KkLineItem.Meta>{meta}</KkLineItem.Meta>
      </KkLineItem.Body>
      {undoButton}
      <KkConfirmDialog
        open={asking}
        onClose={close}
        onConfirm={commit}
        tone="danger"
        eyebrow={UNDO_CONFIRM.eyebrow}
        question={UNDO_CONFIRM.question}
        explanation={UNDO_CONFIRM.explanation}
        facts={NO_FACTS}
        confirmLabel={UNDO_CONFIRM.confirmLabel}
        cancelLabel={UNDO_CONFIRM.cancelLabel}
        closeLabel={UNDO_CONFIRM.closeLabel}
      />
    </KkLineItem>
  );
};
