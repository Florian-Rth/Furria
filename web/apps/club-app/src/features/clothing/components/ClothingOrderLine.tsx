import { KkButton } from '@furria/ui/KkButton';
import { KkChip } from '@furria/ui/KkChip';
import { KkLineItem } from '@furria/ui/KkLineItem';
import type { FC } from 'react';
import { formatEuroCents } from '@/lib/money';
import {
  CANCEL_LABEL,
  CANCEL_ONE_LABEL,
  LINE_WORD_LABELS,
  LOAN_PRICE,
  quantityTimes,
  variantLabel,
} from '../clothing-copy';
import { designTextsOfSummary } from '../design-plates';
import type { ClothingLineGroup } from '../order-view';
import { groupPriceCentsOf, LINE_WORD_TONES } from '../order-view';
import { designLineOf } from '../template-copy';
import { ClothingMyLineDesign } from './ClothingMyLineDesign';
import { ClothingPack } from './ClothingPack';

const THUMB_SIZES = '5rem';

interface ClothingOrderLineProps {
  clothingOrderId: number;
  group: ClothingLineGroup;
  onCancel: (clothingOrderLineId: number) => void;
}

export const ClothingOrderLine: FC<ClothingOrderLineProps> = ({
  clothingOrderId,
  group,
  onCancel,
}) => {
  const { line, quantity, word, cancellableLineId } = group;
  const price = line.kind === 'loan' ? LOAN_PRICE : formatEuroCents(groupPriceCentsOf(group));
  const designLine =
    line.design === null
      ? null
      : designLineOf(
          line.design.templateName,
          designTextsOfSummary(line.design),
          formatEuroCents(line.printPriceCents),
        );
  const designMeta = designLine === null ? null : <KkLineItem.Meta>{designLine}</KkLineItem.Meta>;
  const lineRef = { clothingOrderId, clothingOrderLineId: line.clothingOrderLineId };
  const designPreview =
    line.design === null || word === 'cancelled' ? null : (
      <ClothingMyLineDesign lineRef={lineRef} fabric={line.colourHex} />
    );
  const meta = `${quantityTimes(quantity)} · ${variantLabel(line.colourName, line.size)}`;
  const cancelOne = (): void => {
    if (cancellableLineId !== null) {
      onCancel(cancellableLineId);
    }
  };
  const cancelLabel = quantity === 1 ? CANCEL_LABEL : CANCEL_ONE_LABEL;
  const cancel =
    cancellableLineId === null ? null : (
      <KkButton variant="text" size="small" tone="danger" onClick={cancelOne}>
        {cancelLabel}
      </KkButton>
    );

  return (
    <KkLineItem dimmed={word === 'cancelled'}>
      <KkLineItem.Thumb>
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
        {designPreview}
        <KkLineItem.Foot>
          <KkChip tone={LINE_WORD_TONES[word]} size="small">
            {LINE_WORD_LABELS[word]}
          </KkChip>
          {cancel}
        </KkLineItem.Foot>
      </KkLineItem.Body>
    </KkLineItem>
  );
};
