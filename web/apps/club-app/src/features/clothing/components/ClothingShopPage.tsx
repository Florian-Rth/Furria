import { KkScreen } from '@furria/ui/KkScreen';
import { KkSkeletonToolbar } from '@furria/ui/KkSkeletonToolbar';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { MORE_ORIGIN } from '@/features/session/app-sections';
import { CLOTHING_TITLE } from '../clothing-paths';
import { useClothingActions } from '../hooks/use-clothing-actions';
import { useClothingShop } from '../hooks/use-clothing-shop';
import { ClothingShopBody } from './ClothingShopBody';
import { ClothingShopFilters } from './ClothingShopFilters';
import { ClothingShopHelp } from './ClothingShopHelp';

const TOOLBAR_CHIPS = 4;

interface ClothingShopPageProps {
  filter: string | undefined;
}

export const ClothingShopPage: FC<ClothingShopPageProps> = ({ filter }) => {
  const shop = useClothingShop(filter);
  const actions = useClothingActions();
  const help = toScreenHelp(<ClothingShopHelp />);
  const tools =
    shop.load.state === 'loading' ? (
      <KkSkeletonToolbar chips={TOOLBAR_CHIPS} />
    ) : (
      <ClothingShopFilters
        options={shop.options}
        value={shop.filter}
        onChange={shop.selectFilter}
      />
    );

  return (
    <KkScreen
      kind="list"
      title={CLOTHING_TITLE}
      origin={MORE_ORIGIN}
      actions={actions}
      tools={tools}
      help={help}
    >
      <ClothingShopBody shop={shop} />
    </KkScreen>
  );
};
