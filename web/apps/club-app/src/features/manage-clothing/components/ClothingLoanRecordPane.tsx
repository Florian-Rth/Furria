import { KkAlert } from '@furria/ui/KkAlert';
import { KkButton } from '@furria/ui/KkButton';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkDateField } from '@furria/ui/KkDateField';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { PersonPicker } from '@/features/group-hub/components/PersonPicker';
import {
  ARTICLE_PICK_LABEL,
  LOAN_ARTICLE_LABEL,
  LOAN_PANE_TITLE,
  NO_LOAN_ARTICLES,
  PERSON_LABEL,
  RECORD_LABEL,
  SINCE_LABEL,
  VARIANT_PICK_LABEL,
} from '../clothing-hub-copy';
import { useLoanRecordPane } from '../hooks/use-loan-record-pane';
import { ClothingPaneFrame } from './ClothingPaneFrame';

export const ClothingLoanRecordPane: FC = () => {
  const pane = useLoanRecordPane();
  const noArticles = pane.hasLoanArticles ? null : (
    <KkText variant="body2" tone="secondary">
      {NO_LOAN_ARTICLES}
    </KkText>
  );
  const variants =
    pane.variantChoices === null ? null : (
      <KkChoiceChips
        label={VARIANT_PICK_LABEL}
        choices={pane.variantChoices}
        value={pane.variantValue}
        onChange={pane.chooseVariant}
      />
    );
  const rejection =
    pane.rejection === null ? null : <KkAlert severity="error">{pane.rejection}</KkAlert>;

  return (
    <ClothingPaneFrame icon="handshake" title={LOAN_PANE_TITLE}>
      <KkFormSection title={PERSON_LABEL}>
        <PersonPicker
          selected={pane.person}
          onSelect={pane.choosePerson}
          onClear={pane.clearPerson}
        />
      </KkFormSection>
      <KkFormSection title={ARTICLE_PICK_LABEL}>
        {noArticles}
        <KkSelectField
          name="loan-article"
          label={LOAN_ARTICLE_LABEL}
          value={pane.articleValue}
          options={pane.articleOptions}
          onChange={pane.chooseArticle}
        />
        {variants}
        <KkDateField
          name="loan-since"
          label={SINCE_LABEL}
          value={pane.sinceOn}
          onChange={pane.chooseSince}
          maxDay={pane.today}
        />
      </KkFormSection>
      {rejection}
      <KkButton
        variant="contained"
        size="large"
        disabled={!pane.canSubmit}
        loading={pane.submitting}
        onClick={pane.submit}
      >
        {RECORD_LABEL}
      </KkButton>
    </ClothingPaneFrame>
  );
};
