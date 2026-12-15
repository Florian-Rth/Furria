import { KkMeta } from '@furria/ui/KkMeta';
import { KkToggleChips } from '@furria/ui/KkToggleChips';
import type { FC } from 'react';
import { GROUPS_LABEL } from '../clothing-hub-copy';
import type { ArticleForm } from '../hooks/use-article-form';

interface ClothingGroupsFieldProps {
  form: ArticleForm;
}

export const ClothingGroupsField: FC<ClothingGroupsFieldProps> = ({ form }) => {
  const error =
    form.errors.groups === undefined ? null : <KkMeta tone="accent">{form.errors.groups}</KkMeta>;

  return (
    <>
      <KkToggleChips
        label={GROUPS_LABEL}
        chips={form.groupChips}
        selected={form.selectedGroups}
        onToggle={form.toggleGroup}
      />
      {error}
    </>
  );
};
