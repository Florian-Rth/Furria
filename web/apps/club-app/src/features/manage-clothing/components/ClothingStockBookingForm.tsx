import { KkButton } from '@furria/ui/KkButton';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkNumberField } from '@furria/ui/KkNumberField';
import type { FC } from 'react';
import {
  countDiffOf,
  STEP_LABELS,
  STOCK_ACTION_LABEL,
  STOCK_ACTION_LABELS,
  STOCK_FIELD_LABELS,
  variantLineOf,
} from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { StockPane } from '../hooks/use-stock-pane';

interface ClothingStockBookingFormProps {
  pane: StockPane;
}

export const ClothingStockBookingForm: FC<ClothingStockBookingFormProps> = ({ pane }) => {
  const { selected } = pane;

  if (selected === null) {
    return null;
  }

  const title = variantLineOf(selected.colourName, selected.size);
  const hint =
    pane.action === 'count' && pane.quantity !== null
      ? countDiffOf(pane.quantity, selected.onHand)
      : undefined;
  const invalid = pane.quantityText.trim() !== '' && pane.quantity === null;

  return (
    <KkFormSection title={title} landing={CLOTHING_HUB_SPOTS.stock}>
      <KkChoiceChips
        label={STOCK_ACTION_LABEL}
        choices={pane.actionChoices}
        value={pane.action}
        onChange={pane.chooseAction}
      />
      <KkNumberField
        name="stock-quantity"
        label={STOCK_FIELD_LABELS[pane.action]}
        value={pane.quantityText}
        onChange={pane.setQuantityText}
        stepLabels={STEP_LABELS}
        min={pane.minimum}
        max={pane.maximum}
        hint={hint}
        error={invalid}
      />
      <KkButton
        variant="contained"
        disabled={!pane.canBook}
        loading={pane.booking}
        onClick={pane.book}
      >
        {STOCK_ACTION_LABELS[pane.action]}
      </KkButton>
    </KkFormSection>
  );
};
