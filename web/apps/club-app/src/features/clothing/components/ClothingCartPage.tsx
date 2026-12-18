import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { CLOTHING_CART_TITLE, CLOTHING_ORIGIN } from '../clothing-paths';
import { useClothingCartPage } from '../hooks/use-clothing-cart-page';
import { ClothingCartContent } from './ClothingCartContent';
import { ClothingCartHelp } from './ClothingCartHelp';

export const ClothingCartPage: FC = () => {
  const page = useClothingCartPage();
  const help = toScreenHelp(<ClothingCartHelp />);

  return (
    <KkScreen
      kind="detail"
      title={CLOTHING_CART_TITLE}
      origin={CLOTHING_ORIGIN}
      action={page.action}
      help={help}
    >
      <ClothingCartContent page={page} />
    </KkScreen>
  );
};
