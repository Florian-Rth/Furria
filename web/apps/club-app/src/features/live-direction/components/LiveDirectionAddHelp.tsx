import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ADD_HELP_COPY } from '../live-direction-help-copy';

export const LiveDirectionAddHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{ADD_HELP_COPY.add.title}</KkHelp.Title>
      <KkHelp.Text>{ADD_HELP_COPY.add.text}</KkHelp.Text>
      <KkHelp.Text>{ADD_HELP_COPY.add.existing}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
