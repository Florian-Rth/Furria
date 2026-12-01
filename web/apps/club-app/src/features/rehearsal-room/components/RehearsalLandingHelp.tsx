import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { EDITOR_CHIP, LANDING_HELP } from '../landing-help-copy';

interface RehearsalLandingHelpProps {
  editable: boolean;
  configurable: boolean;
  past: boolean;
}

export const RehearsalLandingHelp: FC<RehearsalLandingHelpProps> = ({
  editable,
  configurable,
  past,
}) => {
  const edit = editable ? (
    <KkHelp.Hint>
      <KkHelp.Title chip={EDITOR_CHIP}>{LANDING_HELP.edit.title}</KkHelp.Title>
      <KkHelp.Text>{LANDING_HELP.edit.text}</KkHelp.Text>
    </KkHelp.Hint>
  ) : null;
  const settings = configurable ? (
    <KkHelp.Hint>
      <KkHelp.Title chip={EDITOR_CHIP}>{LANDING_HELP.settings.title}</KkHelp.Title>
      <KkHelp.Text>{LANDING_HELP.settings.text}</KkHelp.Text>
    </KkHelp.Hint>
  ) : null;
  const season = past ? (
    <KkHelp.Hint>
      <KkHelp.Title>{LANDING_HELP.season.title}</KkHelp.Title>
      <KkHelp.Text>{LANDING_HELP.season.text}</KkHelp.Text>
    </KkHelp.Hint>
  ) : null;

  return (
    <ScreenHelp>
      {season}
      <KkHelp.Hint>
        <KkHelp.Title>{LANDING_HELP.practice.title}</KkHelp.Title>
        <KkHelp.Text>{LANDING_HELP.practice.text}</KkHelp.Text>
      </KkHelp.Hint>
      <KkHelp.Hint>
        <KkHelp.Title>{LANDING_HELP.stage.title}</KkHelp.Title>
        <KkHelp.Text>{LANDING_HELP.stage.text}</KkHelp.Text>
      </KkHelp.Hint>
      <KkHelp.Hint>
        <KkHelp.Title>{LANDING_HELP.dates.title}</KkHelp.Title>
        <KkHelp.Text>{LANDING_HELP.dates.text}</KkHelp.Text>
      </KkHelp.Hint>
      <KkHelp.Hint>
        <KkHelp.Title>{LANDING_HELP.steps.title}</KkHelp.Title>
        <KkHelp.Text>{LANDING_HELP.steps.text}</KkHelp.Text>
      </KkHelp.Hint>
      {edit}
      {settings}
    </ScreenHelp>
  );
};
