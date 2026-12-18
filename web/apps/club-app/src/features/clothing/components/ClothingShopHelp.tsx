import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { SHOP_HELP_COPY } from '../clothing-help-copy';

export const ClothingShopHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{SHOP_HELP_COPY.browse.title}</KkHelp.Title>
      <KkHelp.Text>{SHOP_HELP_COPY.browse.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{SHOP_HELP_COPY.loans.title}</KkHelp.Title>
      <KkHelp.Text>{SHOP_HELP_COPY.loans.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{SHOP_HELP_COPY.cart.title}</KkHelp.Title>
      <KkHelp.Text>{SHOP_HELP_COPY.cart.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
