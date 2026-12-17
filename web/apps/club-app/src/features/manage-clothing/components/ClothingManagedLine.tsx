import { KkChip } from '@furria/ui/KkChip';
import { KkLineItem } from '@furria/ui/KkLineItem';
import { KkTickBox } from '@furria/ui/KkTickBox';
import type { FC } from 'react';
import { ClothingPack } from '@/features/clothing/components/ClothingPack';
import { LINE_WORDS, tickLabelOf, variantLineOf } from '../clothing-hub-copy';
import { canCancel, canHandOut } from '../hand-out-queue';
import { LINE_WORD_TONES, linePriceOf, lineWordOf } from '../order-view';
import { managedDesignLineOf } from '../plot-view';
import type { ManagedClothingOrderLine } from '../schemas';
import { ClothingLineCancel } from './ClothingLineCancel';
import { ClothingLinePlot } from './ClothingLinePlot';

const THUMB_SIZES = '3.5rem';

interface ClothingManagedLineProps {
  clothingOrderId: number;
  line: ManagedClothingOrderLine;
  ticked: ReadonlySet<number> | null;
  showsPlot: boolean;
  onToggle: (clothingOrderLineId: number, checked: boolean) => void;
}

export const ClothingManagedLine: FC<ClothingManagedLineProps> = ({
  clothingOrderId,
  line,
  ticked,
  showsPlot,
  onToggle,
}) => {
  const word = lineWordOf(line);
  const toggle = (checked: boolean): void => {
    onToggle(line.clothingOrderLineId, checked);
  };
  const tickable = canHandOut(line);
  const tickLabel = tickLabelOf(line.articleName, line.colourName, line.size);
  const tick =
    ticked === null ? null : (
      <KkTickBox
        label={tickLabel}
        checked={line.state === 'handedOut' || (tickable && ticked.has(line.clothingOrderLineId))}
        onChange={toggle}
        disabled={!tickable}
      />
    );
  const cancel = canCancel(line) ? (
    <ClothingLineCancel clothingOrderLineId={line.clothingOrderLineId} />
  ) : null;
  const meta = variantLineOf(line.colourName, line.size);
  const price = linePriceOf(line);
  const designLine = managedDesignLineOf(line);
  const designMeta = designLine === null ? null : <KkLineItem.Meta>{designLine}</KkLineItem.Meta>;
  const plot =
    showsPlot && line.design !== null && line.state !== 'cancelled' ? (
      <ClothingLinePlot clothingOrderId={clothingOrderId} line={line} />
    ) : null;

  return (
    <KkLineItem dimmed={word === 'cancelled'}>
      {tick}
      <KkLineItem.Thumb size="compact">
        <ClothingPack
          silhouette={line.silhouette}
          colourHex={line.colourHex}
          photo={line.frontPhoto}
          alt={line.articleName}
          sizes={THUMB_SIZES}
        />
      </KkLineItem.Thumb>
      <KkLineItem.Body>
        <KkLineItem.Head>
          <KkLineItem.Title>{line.articleName}</KkLineItem.Title>
          <KkLineItem.Price>{price}</KkLineItem.Price>
        </KkLineItem.Head>
        <KkLineItem.Meta>{meta}</KkLineItem.Meta>
        {designMeta}
        {plot}
        <KkLineItem.Foot>
          <KkChip tone={LINE_WORD_TONES[word]} size="small">
            {LINE_WORDS[word]}
          </KkChip>
          {cancel}
        </KkLineItem.Foot>
      </KkLineItem.Body>
    </KkLineItem>
  );
};
