import type { FC } from 'react';
import { useGroupsQuery } from '@/features/groups/api';
import { useClothingHubContext } from '../clothing-hub-context';
import { GROUP_LOGOS_TITLE, groupLogosTitleOf } from '../print-copy';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { PrintLogoKeeper } from './PrintLogoKeeper';

interface ClothingGroupLogosPaneProps {
  groupId: number;
}

export const ClothingGroupLogosPane: FC<ClothingGroupLogosPaneProps> = ({ groupId }) => {
  const hub = useClothingHubContext();
  const groups = useGroupsQuery(hub.allowed);
  const groupName = groups.data?.groups.find((group) => group.groupId === groupId)?.name;
  const title = groupName === undefined ? GROUP_LOGOS_TITLE : groupLogosTitleOf(groupName);

  return (
    <ClothingPaneFrame icon="group" title={title}>
      <PrintLogoKeeper groupId={groupId} />
    </ClothingPaneFrame>
  );
};
