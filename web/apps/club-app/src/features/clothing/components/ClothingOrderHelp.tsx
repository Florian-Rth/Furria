import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ORDER_HELP_COPY } from '../clothing-help-copy';

export const ClothingOrderHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{ORDER_HELP_COPY.lines.title}</KkHelp.Title>
      <KkHelp.Text>{ORDER_HELP_COPY.lines.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ORDER_HELP_COPY.cancel.title}</KkHelp.Title>
      <KkHelp.Text>{ORDER_HELP_COPY.cancel.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ORDER_HELP_COPY.pay.title}</KkHelp.Title>
      <KkHelp.Text>{ORDER_HELP_COPY.pay.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
