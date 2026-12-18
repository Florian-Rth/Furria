import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { batchCountsOf, supplierCountOf, variantLineOf } from '../clothing-hub-copy';
import type { ClothingSupplierRow as SupplierRow } from '../schemas';

interface ClothingSupplierRowProps {
  row: SupplierRow;
}

export const ClothingSupplierRow: FC<ClothingSupplierRowProps> = ({ row }) => {
  const thumb = <KkColourDot colour={row.colourHex} />;
  const title = variantLineOf(row.colourName, row.size);
  const span = supplierCountOf(row.total);
  const meta = batchCountsOf(row.lineCount, row.stockQuantity);

  return <KkFactRow title={title} span={span} meta={meta} thumb={thumb} />;
};
