import { KkMasterDetail } from '@furria/ui/KkMasterDetail';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { HUB_SPANS } from '../hub-layout';
import { ClothingHubMaster } from './ClothingHubMaster';
import { ClothingPaneSlot } from './ClothingPaneSlot';

export const ClothingHubBody: FC = () => {
  const { isWide, pane } = useClothingHubContext();
  const masterSpan = isWide && pane !== null ? HUB_SPANS.masterWithPane : HUB_SPANS.masterAlone;

  return (
    <KkMasterDetail>
      <KkMasterDetail.Master span={masterSpan}>
        <ClothingHubMaster />
      </KkMasterDetail.Master>
      <ClothingPaneSlot />
    </KkMasterDetail>
  );
};
