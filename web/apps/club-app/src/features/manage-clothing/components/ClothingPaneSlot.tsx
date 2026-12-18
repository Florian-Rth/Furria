import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkMasterDetail } from '@furria/ui/KkMasterDetail';
import type { FC } from 'react';
import { useShownPane } from '@/lib/use-shown-pane';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLOSE_LABEL, HUB_TITLE } from '../clothing-hub-copy';
import { clothingPaneKeyOf } from '../clothing-pane';
import { HUB_SPANS } from '../hub-layout';
import { ClothingPaneView } from './ClothingPaneView';

export const ClothingPaneSlot: FC = () => {
  const hub = useClothingHubContext();
  const shown = useShownPane(hub.pane, clothingPaneKeyOf);
  const shownKey = clothingPaneKeyOf(shown);
  const paneOpen = hub.pane !== null;

  if (!hub.isWide) {
    return (
      <KkBottomDrawer
        open={paneOpen}
        label={HUB_TITLE}
        closeLabel={CLOSE_LABEL}
        onClose={hub.closePane}
      >
        <ClothingPaneView key={shownKey} pane={shown} />
      </KkBottomDrawer>
    );
  }

  if (!paneOpen) {
    return null;
  }

  return (
    <KkMasterDetail.Detail span={HUB_SPANS.pane}>
      <ClothingPaneView key={shownKey} pane={hub.pane} />
    </KkMasterDetail.Detail>
  );
};
