import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkPrintSheet } from '@furria/ui/KkPrintSheet';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import {
  deadlineLineOf,
  NO_SUPPLIER_ROWS,
  piecesOf,
  SUPPLIER_PANE_TITLE,
  SUPPLIER_TOTAL_LABEL,
} from '../clothing-hub-copy';
import type { ClothingSupplierList } from '../schemas';
import type { SupplierGroup } from '../supplier-list';
import { ClothingSupplierRow } from './ClothingSupplierRow';

interface ClothingSupplierSheetProps {
  list: ClothingSupplierList;
  groups: readonly SupplierGroup[];
}

export const ClothingSupplierSheet: FC<ClothingSupplierSheetProps> = ({ list, groups }) => {
  const sections = groups.map((group) => {
    const rows = group.rows.map((row) => (
      <ClothingSupplierRow key={row.clothingVariantId} row={row} />
    ));

    return (
      <KkPanelSection key={group.clothingArticleId} title={group.articleName}>
        <KkPanel>{rows}</KkPanel>
      </KkPanelSection>
    );
  });
  const empty =
    groups.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_SUPPLIER_ROWS}
      </KkText>
    ) : null;
  const deadline = deadlineLineOf(list.orderDeadline);
  const total = `${SUPPLIER_TOTAL_LABEL}: ${piecesOf(list.total)}`;

  return (
    <KkPrintSheet label={SUPPLIER_PANE_TITLE}>
      <Stack sx={{ gap: 2, minWidth: 0 }}>
        <Stack sx={{ gap: 0.25, minWidth: 0 }}>
          <KkText variant="subtitle1">{list.title}</KkText>
          <KkText variant="body2" tone="secondary">
            {deadline}
          </KkText>
        </Stack>
        {empty}
        {sections}
        <KkText variant="subtitle2">{total}</KkText>
      </Stack>
    </KkPrintSheet>
  );
};
