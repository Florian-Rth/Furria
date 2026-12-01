import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ScreenHelpShow } from '@/features/help/components/ScreenHelpShow';
import { ACT_KINDS_HELP_COPY, ACT_KINDS_HELP_SPOTS } from '../act-kinds-help-copy';

export const ActKindEditorHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{ACT_KINDS_HELP_COPY.editorName.title}</KkHelp.Title>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.editorName.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACT_KINDS_HELP_COPY.spread.title}</KkHelp.Title>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.spread.text}</KkHelp.Text>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.spread.evening}</KkHelp.Text>
      <ScreenHelpShow spot={ACT_KINDS_HELP_SPOTS.spread} />
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{ACT_KINDS_HELP_COPY.own.title}</KkHelp.Title>
      <KkHelp.Text>{ACT_KINDS_HELP_COPY.own.archive}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
