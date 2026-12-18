import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { CLOTHING_ACCOUNT_ORIGIN, CLOTHING_ACCOUNT_TITLE } from '../clothing-paths';
import { useClothingOrderPage } from '../hooks/use-clothing-order-page';
import { ClothingOrderContent } from './ClothingOrderContent';
import { ClothingOrderHelp } from './ClothingOrderHelp';

interface ClothingOrderPageProps {
  orderId: string;
}

export const ClothingOrderPage: FC<ClothingOrderPageProps> = ({ orderId }) => {
  const page = useClothingOrderPage(orderId);
  const help = toScreenHelp(<ClothingOrderHelp />);
  const title = page.title ?? CLOTHING_ACCOUNT_TITLE;

  return (
    <KkScreen kind="detail" title={title} origin={CLOTHING_ACCOUNT_ORIGIN} help={help}>
      <ClothingOrderContent page={page} />
    </KkScreen>
  );
};
