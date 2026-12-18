import type { FC } from 'react';
import { useGroupsQuery } from '@/features/groups/api';
import { PrintLogoKeeper } from '@/features/print-logos/components/PrintLogoKeeper';
import { useClothingHubContext } from '../clothing-hub-context';
import { GROUP_LOGOS_TITLE, groupLogosTitleOf } from '../print-copy';
import { ClothingPaneFrame } from './ClothingPaneFrame';

interface ClothingGroupLogosPaneProps {
  groupId: number;
}

export const ClothingGroupLogosPane: FC<ClothingGroupLogosPaneProps> = ({ groupId }) => {
  const hub = useClothingHubContext();
  const groups = useGroupsQuery(hub.allowed);
  const groupName = groups.data?.groups.find((group) => group.groupId === groupId)?.name;
  const title = groupName === undefined ? GROUP_LOGOS_TITLE : groupLogosTitleOf(groupName);
  const owner = { kind: 'group', groupId } as const;

  return (
    <ClothingPaneFrame icon="group" title={title}>
      <PrintLogoKeeper owner={owner} />
    </ClothingPaneFrame>
  );
};
