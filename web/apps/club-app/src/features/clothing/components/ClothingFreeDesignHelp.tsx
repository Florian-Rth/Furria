import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { FREE_DESIGN_HELP_COPY } from '../free-design-copy';

export const ClothingFreeDesignHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{FREE_DESIGN_HELP_COPY.layers.title}</KkHelp.Title>
      <KkHelp.Text>{FREE_DESIGN_HELP_COPY.layers.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{FREE_DESIGN_HELP_COPY.move.title}</KkHelp.Title>
      <KkHelp.Text>{FREE_DESIGN_HELP_COPY.move.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{FREE_DESIGN_HELP_COPY.edit.title}</KkHelp.Title>
      <KkHelp.Text>{FREE_DESIGN_HELP_COPY.edit.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{FREE_DESIGN_HELP_COPY.price.title}</KkHelp.Title>
      <KkHelp.Text>{FREE_DESIGN_HELP_COPY.price.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
