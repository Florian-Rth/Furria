import { KkChip } from '@furria/ui/KkChip';
import { KkLineItem } from '@furria/ui/KkLineItem';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { ClothingPack } from '@/features/clothing/components/ClothingPack';
import {
  fullNameOf,
  NOT_ACTIVE_TAG,
  sinceOf,
  TAKE_BACK_TAG,
  variantLineOf,
} from '../clothing-hub-copy';
import type { ManagedClothingLoan } from '../schemas';
import { ClothingLoanEnd } from './ClothingLoanEnd';

const THUMB_SIZES = '3.5rem';
const SEPARATOR = ' · ';

interface ClothingLoanRowProps {
  loan: ManagedClothingLoan;
}

export const ClothingLoanRow: FC<ClothingLoanRowProps> = ({ loan }) => {
  const name = fullNameOf(loan.holder);
  const since = sinceOf(loan.sinceOn);
  const meta = [loan.articleName, variantLineOf(loan.colourName, loan.size)].join(SEPARATOR);
  const takeBack = loan.isToTakeBack ? (
    <KkChip tone="gold" size="small">
      {TAKE_BACK_TAG}
    </KkChip>
  ) : null;
  const inactive = loan.holderIsActiveInClub ? null : (
    <KkChip tone="neutral" size="small">
      {NOT_ACTIVE_TAG}
    </KkChip>
  );

  return (
    <KkLineItem>
      <KkLineItem.Thumb size="compact">
        <ClothingPack
          silhouette={loan.silhouette}
          colourHex={loan.colourHex}
          photo={loan.frontPhoto}
          alt={loan.articleName}
          sizes={THUMB_SIZES}
        />
      </KkLineItem.Thumb>
      <KkLineItem.Body>
        <KkLineItem.Head>
          <KkLineItem.Title>{name}</KkLineItem.Title>
          <KkLineItem.Price>{since}</KkLineItem.Price>
        </KkLineItem.Head>
        <KkLineItem.Meta>{meta}</KkLineItem.Meta>
        <KkLineItem.Foot>
          <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
            {takeBack}
            {inactive}
          </Stack>
          <Stack direction="row" sx={{ gap: 1 }}>
            <ClothingLoanEnd clothingLoanId={loan.clothingLoanId} ending="return" />
            <ClothingLoanEnd clothingLoanId={loan.clothingLoanId} ending="retire" />
          </Stack>
        </KkLineItem.Foot>
      </KkLineItem.Body>
    </KkLineItem>
  );
};
