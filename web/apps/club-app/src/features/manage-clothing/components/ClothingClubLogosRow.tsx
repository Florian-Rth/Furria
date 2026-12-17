import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLUB_OWNER_LABEL, logoCountOf } from '../print-copy';

interface ClothingClubLogosRowProps {
  logoCount: number;
}

export const ClothingClubLogosRow: FC<ClothingClubLogosRowProps> = ({ logoCount }) => {
  const hub = useClothingHubContext();

  return (
    <KkFactRow
      title={CLUB_OWNER_LABEL}
      span={logoCountOf(logoCount)}
      dimmed={logoCount === 0}
      highlight={hub.pane?.kind === 'clubLogos'}
      onSelect={hub.openClubLogos}
    />
  );
};
