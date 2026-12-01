import { KkHealthStrip } from '@furria/ui/KkHealthStrip';
import type { FC } from 'react';
import type { ActsFilterEntry } from '../acts-catalogue';
import { toFilterAriaLabel, toFilterIcon, toFilterLabel } from '../acts-copy';
import type { ActsFilter } from '../schemas';

interface ActsFilterChipProps {
  entry: ActsFilterEntry;
  selected: boolean;
  quietNote: string;
  onChoose: (filter: ActsFilter) => void;
}

export const ActsFilterChip: FC<ActsFilterChipProps> = ({
  entry,
  selected,
  quietNote,
  onChoose,
}) => {
  const choose = (): void => {
    onChoose(entry.filter);
  };
  const label = toFilterLabel(entry.filter, entry.kindName);
  const icon = toFilterIcon(entry.filter);
  const ariaLabel = toFilterAriaLabel(label, entry.count);
  const shown = entry.count === 0 ? null : String(entry.count);

  return (
    <KkHealthStrip.Filter
      icon={icon}
      label={label}
      count={shown}
      quietNote={quietNote}
      ariaLabel={ariaLabel}
      selected={selected}
      onSelect={choose}
    />
  );
};
