import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { EDITOR_CHIP } from '../landing-help-copy';
import { STEPS_HELP } from '../steps-help-copy';

interface RehearsalStepsHelpProps {
  editable: boolean;
}

export const RehearsalStepsHelp: FC<RehearsalStepsHelpProps> = ({ editable }) => {
  const edit = editable ? (
    <KkHelp.Hint>
      <KkHelp.Title chip={EDITOR_CHIP}>{STEPS_HELP.edit.title}</KkHelp.Title>
      <KkHelp.Text>{STEPS_HELP.edit.text}</KkHelp.Text>
    </KkHelp.Hint>
  ) : null;

  return (
    <ScreenHelp>
      <KkHelp.Hint>
        <KkHelp.Title>{STEPS_HELP.list.title}</KkHelp.Title>
        <KkHelp.Text>{STEPS_HELP.list.text}</KkHelp.Text>
      </KkHelp.Hint>
      <KkHelp.Hint>
        <KkHelp.Title>{STEPS_HELP.step.title}</KkHelp.Title>
        <KkHelp.Text>{STEPS_HELP.step.text}</KkHelp.Text>
      </KkHelp.Hint>
      <KkHelp.Hint>
        <KkHelp.Title>{STEPS_HELP.gaps.title}</KkHelp.Title>
        <KkHelp.Text>{STEPS_HELP.gaps.text}</KkHelp.Text>
      </KkHelp.Hint>
      {edit}
    </ScreenHelp>
  );
};
