import type { KkFilterOption } from '@furria/ui/filter-chip-entries';
import { KkFilterChips } from '@furria/ui/KkFilterChips';
import type { FC } from 'react';
import { SHOP_FILTER_LABEL } from '../clothing-copy';

interface ClothingShopFiltersProps {
  options: readonly KkFilterOption[];
  value: string;
  onChange: (filter: string) => void;
}

export const ClothingShopFilters: FC<ClothingShopFiltersProps> = ({ options, value, onChange }) => (
  <KkFilterChips label={SHOP_FILTER_LABEL} options={options} value={value} onChange={onChange} />
);
