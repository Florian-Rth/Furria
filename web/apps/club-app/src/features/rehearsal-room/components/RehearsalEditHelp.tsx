import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { EDIT_HELP } from '../edit-help-copy';

const HINTS = [
  EDIT_HELP.line,
  EDIT_HELP.tablet,
  EDIT_HELP.newSteps,
  EDIT_HELP.steps,
  EDIT_HELP.swap,
  EDIT_HELP.parts,
  EDIT_HELP.formation,
  EDIT_HELP.shapes,
  EDIT_HELP.walk,
  EDIT_HELP.ways,
  EDIT_HELP.facing,
  EDIT_HELP.check,
  EDIT_HELP.songs,
  EDIT_HELP.beat,
  EDIT_HELP.add,
  EDIT_HELP.replace,
  EDIT_HELP.crop,
  EDIT_HELP.loose,
  EDIT_HELP.videos,
  EDIT_HELP.videoList,
  EDIT_HELP.videoCheck,
  EDIT_HELP.undo,
  EDIT_HELP.saved,
  EDIT_HELP.more,
  EDIT_HELP.countSnap,
];

export const RehearsalEditHelp: FC = () => {
  const hints = HINTS.map((hint) => (
    <KkHelp.Hint key={hint.title}>
      <KkHelp.Title>{hint.title}</KkHelp.Title>
      <KkHelp.Text>{hint.text}</KkHelp.Text>
    </KkHelp.Hint>
  ));

  return <ScreenHelp>{hints}</ScreenHelp>;
};
