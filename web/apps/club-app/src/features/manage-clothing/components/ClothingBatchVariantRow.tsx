import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import {
  batchCountsOf,
  receivedOfLine,
  supplierCountOf,
  variantLineOf,
} from '../clothing-hub-copy';
import type { ClothingBatchVariant } from '../schemas';

const SEPARATOR = ' · ';

interface ClothingBatchVariantRowProps {
  variant: ClothingBatchVariant;
  showsReceived: boolean;
}

export const ClothingBatchVariantRow: FC<ClothingBatchVariantRowProps> = ({
  variant,
  showsReceived,
}) => {
  const counts = batchCountsOf(variant.lineCount, variant.stockQuantity);
  const meta = showsReceived
    ? [counts, receivedOfLine(variant.receivedQuantity, variant.total)].join(SEPARATOR)
    : counts;
  const short = showsReceived && variant.receivedQuantity < variant.total ? 'gold' : undefined;
  const thumb = <KkColourDot colour={variant.colourHex} />;
  const title = variantLineOf(variant.colourName, variant.size);
  const span = supplierCountOf(variant.total);
  const empty = variant.total === 0;

  return (
    <KkFactRow title={title} span={span} meta={meta} thumb={thumb} tone={short} dimmed={empty} />
  );
};
