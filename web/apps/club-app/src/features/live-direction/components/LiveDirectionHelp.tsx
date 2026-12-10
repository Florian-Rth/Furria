import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { DESK_HELP_COPY } from '../live-direction-help-copy';

export const LiveDirectionHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.start.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.start.text}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.start.one}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.next.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.next.text}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.next.devices}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.waiting.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.waiting.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.end.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.end.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
