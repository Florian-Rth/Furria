import { KkButton } from '@furria/ui/KkButton';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkPriceField } from '@furria/ui/KkPriceField';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { PersonPicker } from '@/features/group-hub/components/PersonPicker';
import {
  ARTICLE_PICK_LABEL,
  CASH_FIELD_LABEL,
  CASH_TAKEN_LABEL,
  euroOf,
  HAND_OUT_CASH_INVALID,
  HAND_OUT_TITLE,
  handOutSubmitOf,
  PERSON_LABEL,
  PIECES_TITLE,
  TOTAL_LABEL,
  VARIANT_PICK_LABEL,
} from '../clothing-hub-copy';
import { useHandOutPane } from '../hooks/use-hand-out-pane';
import { ClothingHandOutPieces } from './ClothingHandOutPieces';
import { ClothingPaneFrame } from './ClothingPaneFrame';

export const ClothingHandOutPane: FC = () => {
  const pane = useHandOutPane();
  const variants =
    pane.variantChoices === null ? null : (
      <KkChoiceChips
        label={VARIANT_PICK_LABEL}
        choices={pane.variantChoices}
        value={null}
        onChange={pane.addVariant}
      />
    );
  const total = `${TOTAL_LABEL} ${euroOf(pane.totalCents)}`;
  const cashHelper = pane.cashInvalid ? HAND_OUT_CASH_INVALID : undefined;
  const cashField = pane.takesCash ? (
    <KkPriceField
      name="hand-out-cash"
      label={CASH_FIELD_LABEL}
      value={pane.cashText}
      onChange={pane.setCashText}
      error={pane.cashInvalid}
      helperText={cashHelper}
    />
  ) : null;
  const cash =
    pane.totalCents > 0 ? (
      <>
        <KkSwitchRow label={CASH_TAKEN_LABEL} checked={pane.takesCash} onChange={pane.toggleCash} />
        {cashField}
      </>
    ) : null;
  const submitLabel = handOutSubmitOf(pane.pieces.length);

  return (
    <ClothingPaneFrame icon="handshake" title={HAND_OUT_TITLE}>
      <KkFormSection title={PERSON_LABEL}>
        <PersonPicker
          selected={pane.person}
          onSelect={pane.choosePerson}
          onClear={pane.clearPerson}
        />
      </KkFormSection>
      <KkFormSection title={PIECES_TITLE}>
        <KkSelectField
          name="hand-out-article"
          label={ARTICLE_PICK_LABEL}
          value={pane.articleValue}
          options={pane.articleOptions}
          onChange={pane.chooseArticle}
        />
        {variants}
        <ClothingHandOutPieces pieces={pane.pieces} onRemove={pane.removePiece} />
        <KkText variant="subtitle1">{total}</KkText>
        {cash}
      </KkFormSection>
      <KkButton
        variant="contained"
        size="large"
        disabled={!pane.canSubmit}
        loading={pane.submitting}
        onClick={pane.submit}
      >
        {submitLabel}
      </KkButton>
    </ClothingPaneFrame>
  );
};
