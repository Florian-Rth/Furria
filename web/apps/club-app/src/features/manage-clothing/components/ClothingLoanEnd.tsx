import { KkButton } from '@furria/ui/KkButton';
import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import { useState } from 'react';
import { useClothingLoanEnd } from '../api';
import { LOAN_END_CONFIRMS, RETIRE_LABEL, RETURN_LABEL } from '../clothing-hub-copy';
import type { ClothingLoanEnding } from '../requests';

const NO_FACTS: readonly [] = [];
const END_LABELS: Record<ClothingLoanEnding, string> = {
  return: RETURN_LABEL,
  retire: RETIRE_LABEL,
};
const END_TONES = { return: 'default', retire: 'danger' } as const;
const CONFIRM_TONES = { return: 'neutral', retire: 'danger' } as const;

interface ClothingLoanEndProps {
  clothingLoanId: number;
  ending: ClothingLoanEnding;
}

export const ClothingLoanEnd: FC<ClothingLoanEndProps> = ({ clothingLoanId, ending }) => {
  const end = useClothingLoanEnd();
  const [asking, setAsking] = useState(false);
  const confirm = LOAN_END_CONFIRMS[ending];
  const ask = (): void => {
    setAsking(true);
  };
  const close = (): void => {
    setAsking(false);
  };
  const commit = (): void => {
    setAsking(false);
    end.mutate({ clothingLoanId, ending });
  };

  return (
    <>
      <KkButton
        variant="text"
        size="small"
        tone={END_TONES[ending]}
        loading={end.isPending}
        onClick={ask}
      >
        {END_LABELS[ending]}
      </KkButton>
      <KkConfirmDialog
        open={asking}
        onClose={close}
        onConfirm={commit}
        tone={CONFIRM_TONES[ending]}
        eyebrow={confirm.eyebrow}
        question={confirm.question}
        explanation={confirm.explanation}
        facts={NO_FACTS}
        confirmLabel={confirm.confirmLabel}
        cancelLabel={confirm.cancelLabel}
        closeLabel={confirm.closeLabel}
      />
    </>
  );
};
