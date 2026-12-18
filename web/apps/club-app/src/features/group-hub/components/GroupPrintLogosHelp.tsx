import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { GROUP_PRINT_LOGOS_HELP } from '../group-hub-help-copy';

export const GroupPrintLogosHelp: FC = () => {
  const hints = GROUP_PRINT_LOGOS_HELP.map((hint) => (
    <KkHelp.Hint key={hint.title}>
      <KkHelp.Title>{hint.title}</KkHelp.Title>
      <KkHelp.Text>{hint.text}</KkHelp.Text>
    </KkHelp.Hint>
  ));

  return <ScreenHelp>{hints}</ScreenHelp>;
};
