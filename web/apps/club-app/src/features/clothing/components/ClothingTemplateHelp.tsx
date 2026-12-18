import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { TEMPLATE_HELP_COPY } from '../clothing-help-copy';

export const ClothingTemplateHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{TEMPLATE_HELP_COPY.template.title}</KkHelp.Title>
      <KkHelp.Text>{TEMPLATE_HELP_COPY.template.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{TEMPLATE_HELP_COPY.logo.title}</KkHelp.Title>
      <KkHelp.Text>{TEMPLATE_HELP_COPY.logo.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{TEMPLATE_HELP_COPY.foil.title}</KkHelp.Title>
      <KkHelp.Text>{TEMPLATE_HELP_COPY.foil.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{TEMPLATE_HELP_COPY.price.title}</KkHelp.Title>
      <KkHelp.Text>{TEMPLATE_HELP_COPY.price.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
