import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { SETTINGS_HELP } from '../settings-help-copy';

export const RehearsalSettingsHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{SETTINGS_HELP.seats.title}</KkHelp.Title>
      <KkHelp.Text>{SETTINGS_HELP.seats.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{SETTINGS_HELP.spread.title}</KkHelp.Title>
      <KkHelp.Text>{SETTINGS_HELP.spread.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{SETTINGS_HELP.edit.title}</KkHelp.Title>
      <KkHelp.Text>{SETTINGS_HELP.edit.text}</KkHelp.Text>
    </KkHelp.Hint>
    <KkHelp.Hint>
      <KkHelp.Title>{SETTINGS_HELP.archive.title}</KkHelp.Title>
      <KkHelp.Text>{SETTINGS_HELP.archive.text}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
