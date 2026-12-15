import type { KkSegmentSwitchItem } from '@furria/ui/KkSegmentSwitch';
import { KkSegmentSwitch } from '@furria/ui/KkSegmentSwitch';
import type { FC } from 'react';
import type { ClothingHubTab } from '../clothing-hub-copy';
import { TAB_LABELS, TABS_LABEL } from '../clothing-hub-copy';

const TABS: readonly ClothingHubTab[] = ['orders', 'articles', 'batches', 'loans', 'print'];

const TAB_ICONS = {
  orders: 'shoppingBag',
  articles: 'wardrobe',
  batches: 'inbox',
  loans: 'handshake',
  print: 'shapes',
} as const;

const ITEMS: readonly KkSegmentSwitchItem[] = TABS.map((tab) => ({
  id: tab,
  label: TAB_LABELS[tab],
  icon: TAB_ICONS[tab],
  count: null,
  countLabel: '',
}));

const tabOf = (id: string): ClothingHubTab | undefined => TABS.find((tab) => tab === id);

interface ClothingHubTabsProps {
  tab: ClothingHubTab;
  onChoose: (tab: ClothingHubTab) => void;
}

export const ClothingHubTabs: FC<ClothingHubTabsProps> = ({ tab, onChoose }) => {
  const choose = (id: string): void => {
    const next = tabOf(id);

    if (next !== undefined) {
      onChoose(next);
    }
  };

  return (
    <KkSegmentSwitch label={TABS_LABEL} items={ITEMS} value={tab} onChange={choose} scrollable />
  );
};
