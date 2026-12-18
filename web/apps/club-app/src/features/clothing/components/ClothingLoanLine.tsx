import { KkLineItem } from '@furria/ui/KkLineItem';
import type { FC } from 'react';
import { loanSince, variantLabel } from '../clothing-copy';
import type { MyClothingLoan } from '../schemas';
import { ClothingPack } from './ClothingPack';

const THUMB_SIZES = '5rem';

interface ClothingLoanLineProps {
  loan: MyClothingLoan;
}

export const ClothingLoanLine: FC<ClothingLoanLineProps> = ({ loan }) => (
  <KkLineItem>
    <KkLineItem.Thumb>
      <ClothingPack
        silhouette={loan.silhouette}
        colourHex={loan.colourHex}
        photo={loan.frontPhoto}
        alt={loan.articleName}
        sizes={THUMB_SIZES}
      />
    </KkLineItem.Thumb>
    <KkLineItem.Body>
      <KkLineItem.Title>{loan.articleName}</KkLineItem.Title>
      <KkLineItem.Meta>{variantLabel(loan.colourName, loan.size)}</KkLineItem.Meta>
      <KkLineItem.Meta>{loanSince(loan.sinceOn)}</KkLineItem.Meta>
    </KkLineItem.Body>
  </KkLineItem>
);
