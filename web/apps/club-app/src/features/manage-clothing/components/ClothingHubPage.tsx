import { KkScreen } from '@furria/ui/KkScreen';
import { KkVisuallyHidden } from '@furria/ui/KkVisuallyHidden';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { RequirePermission } from '@/features/session/components/RequirePermission';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { ClothingHubContext } from '../clothing-hub-context';
import { HUB_ORIGIN, HUB_PATH, HUB_TITLE } from '../clothing-hub-copy';
import { useClothingHub } from '../hooks/use-clothing-hub';
import { useClothingHubActions } from '../hooks/use-clothing-hub-actions';
import { ClothingHubBody } from './ClothingHubBody';
import { ClothingHubHelp } from './ClothingHubHelp';
import { ClothingHubTabs } from './ClothingHubTabs';

export const ClothingHubPage: FC = () => {
  const hub = useClothingHub();
  const actions = useClothingHubActions(hub);
  const help = hub.allowed ? toScreenHelp(<ClothingHubHelp tab={hub.tab} />) : undefined;
  const tools = hub.allowed ? (
    <ClothingHubTabs tab={hub.tab} onChoose={hub.chooseTab} />
  ) : undefined;

  return (
    <KkScreen
      kind="working"
      sceneKey={HUB_PATH}
      title={HUB_TITLE}
      origin={HUB_ORIGIN}
      actions={actions}
      tools={tools}
      help={help}
    >
      <KkVisuallyHidden component="h1">{HUB_TITLE}</KkVisuallyHidden>
      <RequirePermission permissionKey={PERMISSION_KEYS.clothingManage}>
        <ClothingHubContext value={hub}>
          <ClothingHubBody />
        </ClothingHubContext>
      </RequirePermission>
    </KkScreen>
  );
};
