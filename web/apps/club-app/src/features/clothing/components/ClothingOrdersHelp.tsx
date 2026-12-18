import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ORDERS_HELP_COPY } from '../clothing-help-copy';

export const ClothingOrdersHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{ORDERS_HELP_COPY.orders.title}</KkHelp.Title>
      <KkHelp.Text>{ORDERS_HELP_COPY.orders.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ORDERS_HELP_COPY.loans.title}</KkHelp.Title>
      <KkHelp.Text>{ORDERS_HELP_COPY.loans.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
