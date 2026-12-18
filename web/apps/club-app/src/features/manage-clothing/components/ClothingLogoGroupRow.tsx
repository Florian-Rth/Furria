import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { toGroupTone } from '@/features/groups/group-identity';
import type { GroupTone } from '@/lib/group-tone';
import { useClothingHubContext } from '../clothing-hub-context';
import { logoCountOf } from '../print-copy';

interface ClothingLogoGroupRowProps {
  groupId: number;
  name: string;
  tone: GroupTone | null;
  logoCount: number;
}

export const ClothingLogoGroupRow: FC<ClothingLogoGroupRowProps> = ({
  groupId,
  name,
  tone,
  logoCount,
}) => {
  const hub = useClothingHubContext();
  const groupTone = toGroupTone(groupId, tone);
  const selected = hub.pane?.kind === 'groupLogos' && hub.pane.groupId === groupId;
  const open = (): void => {
    hub.openGroupLogos(groupId);
  };

  return (
    <KkFactRow
      title={name}
      span={logoCountOf(logoCount)}
      groupTone={groupTone}
      dimmed={logoCount === 0}
      highlight={selected}
      onSelect={open}
    />
  );
};
