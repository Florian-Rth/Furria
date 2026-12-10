import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { FOLLOW_HELP_COPY } from '../live-follow-help-copy';

export const LiveFollowHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{FOLLOW_HELP_COPY.now.title}</KkHelp.Title>
      <KkHelp.Text>{FOLLOW_HELP_COPY.now.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{FOLLOW_HELP_COPY.own.title}</KkHelp.Title>
      <KkHelp.Text>{FOLLOW_HELP_COPY.own.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{FOLLOW_HELP_COPY.order.title}</KkHelp.Title>
      <KkHelp.Text>{FOLLOW_HELP_COPY.order.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
