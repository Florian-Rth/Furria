import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { CART_HELP_COPY } from '../clothing-help-copy';

export const ClothingCartHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{CART_HELP_COPY.lines.title}</KkHelp.Title>
      <KkHelp.Text>{CART_HELP_COPY.lines.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{CART_HELP_COPY.pay.title}</KkHelp.Title>
      <KkHelp.Text>{CART_HELP_COPY.pay.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{CART_HELP_COPY.order.title}</KkHelp.Title>
      <KkHelp.Text>{CART_HELP_COPY.order.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
