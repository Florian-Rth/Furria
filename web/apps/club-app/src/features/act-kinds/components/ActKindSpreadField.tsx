import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkFormSection } from '@furria/ui/KkFormSection';
import type { FC } from 'react';
import { SPREAD_FIELD_LABEL, SPREAD_SECTION_TITLE, toSpreadChoiceLabel } from '../act-kinds-copy';
import { ACT_KINDS_HELP_SPOTS } from '../act-kinds-help-copy';
import type { SpreadChoice } from '../schemas';
import { SPREAD_CHOICES } from '../schemas';

const CHOICES: KkChoiceChip[] = SPREAD_CHOICES.map((choice) => ({
  id: choice,
  label: toSpreadChoiceLabel(choice),
}));

interface ActKindSpreadFieldProps {
  value: SpreadChoice;
  onChange: (id: string) => void;
}

export const ActKindSpreadField: FC<ActKindSpreadFieldProps> = ({ value, onChange }) => (
  <KkFormSection title={SPREAD_SECTION_TITLE} landing={ACT_KINDS_HELP_SPOTS.spread}>
    <KkChoiceChips label={SPREAD_FIELD_LABEL} choices={CHOICES} value={value} onChange={onChange} />
  </KkFormSection>
);
