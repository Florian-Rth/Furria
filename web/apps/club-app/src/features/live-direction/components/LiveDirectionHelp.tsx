import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ScreenHelpShow } from '@/features/help/components/ScreenHelpShow';
import { DESK_HELP_COPY, LIVE_DIRECTION_HELP_SPOTS } from '../live-direction-help-copy';

export const LiveDirectionHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.stage.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.stage.text}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.stage.cards}</KkHelp.Text>
      <ScreenHelpShow spot={LIVE_DIRECTION_HELP_SPOTS.stage} />
    </KkHelp.Hint>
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
      <KkHelp.Title>{DESK_HELP_COPY.calls.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.calls.text}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.calls.mark}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.moves.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.moves.text}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.moves.real}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.moves.out}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.moves.played}</KkHelp.Text>
      <ScreenHelpShow spot={LIVE_DIRECTION_HELP_SPOTS.order} />
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.monitors.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.monitors.text}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.monitors.find}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.monitors.ends}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{DESK_HELP_COPY.more.title}</KkHelp.Title>
      <KkHelp.Text>{DESK_HELP_COPY.more.text}</KkHelp.Text>
      <KkHelp.Text>{DESK_HELP_COPY.more.end}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
