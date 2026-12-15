import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import type { ClothingHubTab } from '../clothing-hub-copy';
import { CLOTHING_HUB_HELP } from '../clothing-hub-help-copy';

interface ClothingHubHelpProps {
  tab: ClothingHubTab;
}

export const ClothingHubHelp: FC<ClothingHubHelpProps> = ({ tab }) => {
  const hints = CLOTHING_HUB_HELP[tab].map((hint) => (
    <KkHelp.Hint key={hint.title}>
      <KkHelp.Title>{hint.title}</KkHelp.Title>
      <KkHelp.Text>{hint.text}</KkHelp.Text>
    </KkHelp.Hint>
  ));

  return <ScreenHelp>{hints}</ScreenHelp>;
};
