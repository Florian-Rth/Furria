import { KkButton } from '@furria/ui/KkButton';
import { KkChip } from '@furria/ui/KkChip';
import { KkLineItem } from '@furria/ui/KkLineItem';
import { KkQuantityStepper } from '@furria/ui/KkQuantityStepper';
import type { FC } from 'react';
import {
  LESS_LABEL,
  LOAN_PRICE,
  LOAN_TAG,
  MORE_LABEL,
  REDESIGN_LABEL,
  REMOVE_LABEL,
  UNAVAILABLE_TAG,
  variantLabel,
} from '../clothing-copy';
import type { ClothingCartRow } from '../hooks/use-clothing-cart-page';
import { ClothingDesignPlates } from './ClothingDesignPlates';
import { ClothingPack } from './ClothingPack';

const STEP_LABELS = { less: LESS_LABEL, more: MORE_LABEL } as const;
const THUMB_SIZES = '5rem';
const TRAILING = { ml: 'auto' } as const;

interface ClothingCartLineProps {
  row: ClothingCartRow;
  disabled: boolean;
  onQuantity: (lineKey: string, quantity: number) => void;
  onRemove: (lineKey: string) => void;
  onRedesign: (lineKey: string) => void;
}

export const ClothingCartLine: FC<ClothingCartLineProps> = ({
  row,
  disabled,
  onQuantity,
  onRemove,
  onRedesign,
}) => {
  const { line } = row;
  const isLoan = line.kind === 'loan';
  const price = isLoan ? LOAN_PRICE : row.price;
  const loanTag = isLoan ? (
    <KkChip tone="ink" size="small">
      {LOAN_TAG}
    </KkChip>
  ) : null;
  const changeQuantity = (quantity: number): void => onQuantity(row.lineKey, quantity);
  const remove = (): void => onRemove(row.lineKey);
  const redesign = (): void => onRedesign(row.lineKey);
  const isHeld = row.unavailable || row.needsRedesign;
  const unavailableTag = (
    <KkChip tone="accent" size="small">
      {UNAVAILABLE_TAG}
    </KkChip>
  );
  const quantityControl = isLoan ? (
    loanTag
  ) : (
    <KkQuantityStepper
      value={line.quantity}
      min={1}
      max={row.maxQuantity}
      labels={STEP_LABELS}
      disabled={disabled}
      onChange={changeQuantity}
    />
  );
  const redesignButton = (
    <KkButton variant="outlined" size="small" disabled={disabled} onClick={redesign}>
      {REDESIGN_LABEL}
    </KkButton>
  );
  const heldControl = row.needsRedesign ? redesignButton : unavailableTag;
  const stepper = isHeld ? heldControl : quantityControl;
  const shownPrice = isHeld ? null : <KkLineItem.Price>{price}</KkLineItem.Price>;
  const designLine =
    row.designLine === null ? null : <KkLineItem.Meta>{row.designLine}</KkLineItem.Meta>;
  const plates =
    row.plates.length === 0 || row.unavailable ? null : (
      <ClothingDesignPlates plates={row.plates} fabric={line.colourHex} />
    );
  const batchFact =
    row.batchFact === null || isHeld ? null : <KkLineItem.Meta>{row.batchFact}</KkLineItem.Meta>;

  return (
    <KkLineItem>
      <KkLineItem.Thumb>
        <ClothingPack
          silhouette={line.silhouette}
          colourHex={line.colourHex}
          photo={row.photo}
          alt={line.articleName}
          sizes={THUMB_SIZES}
        />
      </KkLineItem.Thumb>
      <KkLineItem.Body>
        <KkLineItem.Head>
          <KkLineItem.Title>{line.articleName}</KkLineItem.Title>
          {shownPrice}
        </KkLineItem.Head>
        <KkLineItem.Meta>{variantLabel(line.colourName, line.size)}</KkLineItem.Meta>
        {designLine}
        {plates}
        {batchFact}
        <KkLineItem.Foot>
          {stepper}
          <KkButton variant="text" size="small" disabled={disabled} onClick={remove} sx={TRAILING}>
            {REMOVE_LABEL}
          </KkButton>
        </KkLineItem.Foot>
      </KkLineItem.Body>
    </KkLineItem>
  );
};
