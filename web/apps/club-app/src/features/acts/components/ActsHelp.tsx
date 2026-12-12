import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ScreenHelpShow } from '@/features/help/components/ScreenHelpShow';
import { ACTS_HELP_COPY, ACTS_HELP_SPOTS } from '../acts-help-copy';

export const ActsHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{ACTS_HELP_COPY.catalogue.title}</KkHelp.Title>
      <KkHelp.Text>{ACTS_HELP_COPY.catalogue.text}</KkHelp.Text>
      <KkHelp.Text>{ACTS_HELP_COPY.catalogue.groups}</KkHelp.Text>
      <KkHelp.Text>{ACTS_HELP_COPY.catalogue.session}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACTS_HELP_COPY.carriers.title}</KkHelp.Title>
      <KkHelp.Text>{ACTS_HELP_COPY.carriers.text}</KkHelp.Text>
      <KkHelp.Text>{ACTS_HELP_COPY.carriers.filters}</KkHelp.Text>
      <ScreenHelpShow spot={ACTS_HELP_SPOTS.health} />
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACTS_HELP_COPY.row.title}</KkHelp.Title>
      <KkHelp.Text>{ACTS_HELP_COPY.row.text}</KkHelp.Text>
      <KkHelp.Text>{ACTS_HELP_COPY.row.open}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACTS_HELP_COPY.kinds.title}</KkHelp.Title>
      <KkHelp.Text>{ACTS_HELP_COPY.kinds.text}</KkHelp.Text>
      <ScreenHelpShow spot={ACTS_HELP_SPOTS.kinds} />
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACTS_HELP_COPY.create.title}</KkHelp.Title>
      <KkHelp.Text>{ACTS_HELP_COPY.create.text}</KkHelp.Text>
      <KkHelp.Text>{ACTS_HELP_COPY.create.wishes}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
