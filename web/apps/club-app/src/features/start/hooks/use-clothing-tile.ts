import type { KkStartTileReach } from '@furria/ui/reach';
import { Link } from '@tanstack/react-router';
import {
  CLOTHING_ACCOUNT_TITLE,
  CLOTHING_ORDER_PATH,
  CLOTHING_ORDERS_PATH,
} from '@/features/clothing/clothing-paths';
import type { ClothingTileLine } from '../clothing-tile';
import { clothingTileLinesOf } from '../clothing-tile';
import type { StartPanelOf } from '../start-board';

export interface ClothingTileRow {
  key: string;
  title: string;
  meta: string;
  reach: KkStartTileReach;
}

export interface ClothingTileView {
  reach: KkStartTileReach;
  attention: boolean;
  rows: ClothingTileRow[];
}

const ACCOUNT_REACH: KkStartTileReach = {
  label: `Zu ${CLOTHING_ACCOUNT_TITLE}`,
  component: Link,
  to: CLOTHING_ORDERS_PATH,
};

const reachOf = (line: ClothingTileLine): KkStartTileReach =>
  line.clothingOrderId === null
    ? ACCOUNT_REACH
    : {
        label: line.title,
        component: Link,
        to: CLOTHING_ORDER_PATH,
        params: { orderId: String(line.clothingOrderId) },
      };

const rowOf = (line: ClothingTileLine): ClothingTileRow => ({
  key: line.key,
  title: line.title,
  meta: line.meta,
  reach: reachOf(line),
});

export const useClothingTile = (panel: StartPanelOf<'clothing'>): ClothingTileView => ({
  reach: ACCOUNT_REACH,
  attention: panel.clothing.readyOrders.length > 0,
  rows: clothingTileLinesOf(panel.clothing).map(rowOf),
});
