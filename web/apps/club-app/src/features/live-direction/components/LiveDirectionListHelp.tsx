import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { LIST_HELP_COPY } from '../live-direction-help-copy';

export const LiveDirectionListHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{LIST_HELP_COPY.list.title}</KkHelp.Title>
      <KkHelp.Text>{LIST_HELP_COPY.list.text}</KkHelp.Text>
      <KkHelp.Text>{LIST_HELP_COPY.list.states}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{LIST_HELP_COPY.trial.title}</KkHelp.Title>
      <KkHelp.Text>{LIST_HELP_COPY.trial.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
