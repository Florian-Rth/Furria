import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { PRACTICE_HELP } from '../practice-help-copy';

const HINTS = [
  PRACTICE_HELP.picture,
  PRACTICE_HELP.line,
  PRACTICE_HELP.strip,
  PRACTICE_HELP.dock,
  PRACTICE_HELP.more,
  PRACTICE_HELP.resume,
];

export const RehearsalPracticeHelp: FC = () => {
  const hints = HINTS.map((hint) => (
    <KkHelp.Hint key={hint.title}>
      <KkHelp.Title>{hint.title}</KkHelp.Title>
      <KkHelp.Text>{hint.text}</KkHelp.Text>
    </KkHelp.Hint>
  ));

  return <ScreenHelp>{hints}</ScreenHelp>;
};
