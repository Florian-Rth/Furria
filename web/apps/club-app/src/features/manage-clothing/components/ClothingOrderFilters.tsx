import type { KkFilterOption } from '@furria/ui/filter-chip-entries';
import { KkFilterChips } from '@furria/ui/KkFilterChips';
import type { FC } from 'react';
import { ORDER_FILTER_LABEL, ORDER_FILTER_LABELS } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { ClothingOrderFilter } from '../schemas';
import { ClothingOrderFilterSchema } from '../schemas';

const OPTIONS: readonly KkFilterOption[] = ClothingOrderFilterSchema.options.map((filter) => ({
  id: filter,
  label: ORDER_FILTER_LABELS[filter],
}));

interface ClothingOrderFiltersProps {
  value: ClothingOrderFilter;
  onChange: (filter: ClothingOrderFilter) => void;
}

export const ClothingOrderFilters: FC<ClothingOrderFiltersProps> = ({ value, onChange }) => {
  const choose = (id: string): void => {
    const parsed = ClothingOrderFilterSchema.safeParse(id);

    if (parsed.success) {
      onChange(parsed.data);
    }
  };

  return (
    <KkFilterChips
      label={ORDER_FILTER_LABEL}
      options={OPTIONS}
      value={value}
      onChange={choose}
      landing={CLOTHING_HUB_SPOTS.filters}
    />
  );
};
