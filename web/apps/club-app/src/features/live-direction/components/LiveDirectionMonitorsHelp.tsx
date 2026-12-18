import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { MONITORS_HELP_COPY } from '../live-direction-help-copy';

export const LiveDirectionMonitorsHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{MONITORS_HELP_COPY.connect.title}</KkHelp.Title>
      <KkHelp.Text>{MONITORS_HELP_COPY.connect.text}</KkHelp.Text>
      <KkHelp.Text>{MONITORS_HELP_COPY.connect.trial}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{MONITORS_HELP_COPY.remove.title}</KkHelp.Title>
      <KkHelp.Text>{MONITORS_HELP_COPY.remove.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
