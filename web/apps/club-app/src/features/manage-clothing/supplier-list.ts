import {
  deadlineLineOf,
  piecesOf,
  SUPPLIER_TOTAL_LABEL,
  supplierCountOf,
  variantLineOf,
} from './clothing-hub-copy';
import type { ClothingSupplierList, ClothingSupplierRow } from './schemas';

export interface SupplierGroup {
  clothingArticleId: number;
  articleName: string;
  rows: readonly ClothingSupplierRow[];
  total: number;
}

export const supplierGroupsOf = (rows: readonly ClothingSupplierRow[]): SupplierGroup[] => {
  const groups: SupplierGroup[] = [];

  for (const row of rows) {
    const last = groups.at(-1);
    if (last?.clothingArticleId === row.clothingArticleId) {
      groups[groups.length - 1] = {
        ...last,
        rows: [...last.rows, row],
        total: last.total + row.total,
      };
    } else {
      groups.push({
        clothingArticleId: row.clothingArticleId,
        articleName: row.articleName,
        rows: [row],
        total: row.total,
      });
    }
  }

  return groups;
};

export const supplierTextOf = (
  list: ClothingSupplierList,
  groups: readonly SupplierGroup[],
): string => {
  const blocks = groups.map((group) =>
    [
      group.articleName,
      ...group.rows.map(
        (row) => `${supplierCountOf(row.total)} ${variantLineOf(row.colourName, row.size)}`,
      ),
    ].join('\n'),
  );

  return [
    [list.title, deadlineLineOf(list.orderDeadline)].join('\n'),
    ...blocks,
    `${SUPPLIER_TOTAL_LABEL}: ${piecesOf(list.total)}`,
  ].join('\n\n');
};
