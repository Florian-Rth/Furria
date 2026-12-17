import type { FC } from 'react';
import { PrintLogoKeeper } from '@/features/print-logos/components/PrintLogoKeeper';
import { CLUB_LOGOS_TITLE } from '../print-copy';
import { ClothingPaneFrame } from './ClothingPaneFrame';

const CLUB = { kind: 'club' } as const;

export const ClothingClubLogosPane: FC = () => (
  <ClothingPaneFrame icon="club" title={CLUB_LOGOS_TITLE}>
    <PrintLogoKeeper owner={CLUB} />
  </ClothingPaneFrame>
);
