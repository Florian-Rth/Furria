import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import { ARRIVAL_CONFIRM } from '../clothing-hub-copy';
import type { ArrivalPane } from '../hooks/use-arrival-pane';

interface ClothingArrivalConfirmProps {
  pane: ArrivalPane;
}

export const ClothingArrivalConfirm: FC<ClothingArrivalConfirmProps> = ({ pane }) => (
  <KkConfirmDialog
    open={pane.asking}
    onClose={pane.closeAsk}
    onConfirm={pane.confirm}
    eyebrow={ARRIVAL_CONFIRM.eyebrow}
    question={ARRIVAL_CONFIRM.question}
    explanation={ARRIVAL_CONFIRM.explanation}
    facts={pane.facts}
    confirmLabel={ARRIVAL_CONFIRM.confirmLabel}
    cancelLabel={ARRIVAL_CONFIRM.cancelLabel}
    closeLabel={ARRIVAL_CONFIRM.closeLabel}
  />
);
