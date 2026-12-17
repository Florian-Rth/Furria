import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import type { TemplateGroupChoice } from '../hooks/use-clothing-template-page';
import { GROUP_NAME_LABEL, NO_GROUP_TEXT } from '../template-copy';

interface ClothingTemplateGroupProps {
  group: TemplateGroupChoice;
}

export const ClothingTemplateGroup: FC<ClothingTemplateGroupProps> = ({ group }) => {
  if (group.choices.length === 0) {
    return (
      <KkText variant="body2" tone="secondary">
        {NO_GROUP_TEXT}
      </KkText>
    );
  }

  return (
    <KkChoiceChips
      label={GROUP_NAME_LABEL}
      choices={group.choices}
      value={group.value}
      onChange={group.pick}
    />
  );
};
