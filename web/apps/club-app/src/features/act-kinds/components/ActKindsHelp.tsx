import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ScreenHelpShow } from '@/features/help/components/ScreenHelpShow';
import { ACT_KINDS_HELP_COPY, ACT_KINDS_HELP_SPOTS } from '../act-kinds-help-copy';

export const ActKindsHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{ACT_KINDS_HELP_COPY.list.title}</KkHelp.Title>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.list.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACT_KINDS_HELP_COPY.fromGroupKinds.title}</KkHelp.Title>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.fromGroupKinds.text}</KkHelp.Text>
      <ScreenHelpShow spot={ACT_KINDS_HELP_SPOTS.fromGroupKinds} />
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACT_KINDS_HELP_COPY.own.title}</KkHelp.Title>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.own.text}</KkHelp.Text>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.own.archive}</KkHelp.Text>
      <ScreenHelpShow spot={ACT_KINDS_HELP_SPOTS.own} />
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACT_KINDS_HELP_COPY.spread.title}</KkHelp.Title>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.spread.text}</KkHelp.Text>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.spread.evening}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
