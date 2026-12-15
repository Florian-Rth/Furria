import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { useClothingHubEntry } from '@/features/manage-clothing/hooks/use-clothing-hub-entry';
import { CLOTHING_ACCOUNT_TITLE, CLOTHING_ORIGIN } from '../clothing-paths';
import { useClothingOrdersPage } from '../hooks/use-clothing-orders-page';
import { ClothingOrdersContent } from './ClothingOrdersContent';
import { ClothingOrdersHelp } from './ClothingOrdersHelp';

export const ClothingOrdersPage: FC = () => {
  const page = useClothingOrdersPage();
  const help = toScreenHelp(<ClothingOrdersHelp />);
  const actions = useClothingHubEntry();

  return (
    <KkScreen
      kind="list"
      title={CLOTHING_ACCOUNT_TITLE}
      origin={CLOTHING_ORIGIN}
      actions={actions}
      help={help}
    >
      <ClothingOrdersContent page={page} />
    </KkScreen>
  );
};
