import { KkAlert } from '@furria/ui/KkAlert';
import { KkButton } from '@furria/ui/KkButton';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkMeta } from '@furria/ui/KkMeta';
import { KkPriceField } from '@furria/ui/KkPriceField';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import { KkTextField } from '@furria/ui/KkTextField';
import type { ChangeEvent, FC } from 'react';
import {
  AUDIENCE_LABEL,
  BASICS_TITLE,
  CATEGORY_LABEL,
  KIND_LABEL,
  KIND_LOCKED,
  LOAN_NOT_PERSONALISABLE,
  NAME_LABEL,
  PERSONALISABLE_LABEL,
  PRICE_LABEL,
  SILHOUETTE_LABEL,
} from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { ArticleForm } from '../hooks/use-article-form';
import { ARTICLE_NAME_MAX } from '../limits';
import { ClothingGroupsField } from './ClothingGroupsField';

interface ClothingArticleFormProps {
  form: ArticleForm;
  submitLabel: string;
}

export const ClothingArticleForm: FC<ClothingArticleFormProps> = ({ form, submitLabel }) => {
  const { values, errors } = form;
  const isLoan = values.kind === 'loan';
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    form.setName(event.target.value);
  };
  const kindNote = form.kindLocked ? <KkMeta>{KIND_LOCKED}</KkMeta> : null;
  const price = isLoan ? null : (
    <KkPriceField
      name="article-price"
      label={PRICE_LABEL}
      value={values.price}
      onChange={form.setPrice}
      error={errors.price !== undefined}
      helperText={errors.price}
    />
  );
  const personalisableNote = isLoan ? LOAN_NOT_PERSONALISABLE : undefined;
  const personalisable = isLoan ? false : values.isPersonalisable;
  const groups = values.audience === 'groups' ? <ClothingGroupsField form={form} /> : null;
  const rejection =
    form.rejection === null ? null : <KkAlert severity="error">{form.rejection}</KkAlert>;

  return (
    <KkFormSection title={BASICS_TITLE} landing={CLOTHING_HUB_SPOTS.basics}>
      <KkTextField
        name="article-name"
        label={NAME_LABEL}
        value={values.name}
        onChange={changeName}
        maxLength={ARTICLE_NAME_MAX}
        required
        error={errors.name !== undefined}
        helperText={errors.name}
      />
      <KkChoiceChips
        label={KIND_LABEL}
        choices={form.kindChoices}
        value={values.kind}
        onChange={form.chooseKind}
      />
      {kindNote}
      <KkSelectField
        name="article-category"
        label={CATEGORY_LABEL}
        value={values.category}
        options={form.categoryOptions}
        onChange={form.chooseCategory}
      />
      <KkSelectField
        name="article-silhouette"
        label={SILHOUETTE_LABEL}
        value={values.silhouette}
        options={form.silhouetteOptions}
        onChange={form.chooseSilhouette}
      />
      {price}
      <KkSwitchRow
        label={PERSONALISABLE_LABEL}
        checked={personalisable}
        onChange={form.setPersonalisable}
        description={personalisableNote}
        disabled={isLoan}
      />
      <KkChoiceChips
        label={AUDIENCE_LABEL}
        choices={form.audienceChoices}
        value={values.audience}
        onChange={form.chooseAudience}
      />
      {groups}
      {rejection}
      <KkButton
        variant="contained"
        disabled={!form.canSave}
        loading={form.saving}
        onClick={form.save}
      >
        {submitLabel}
      </KkButton>
    </KkFormSection>
  );
};
