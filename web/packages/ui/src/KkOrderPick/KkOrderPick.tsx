import { KkOrderPickRoot } from './internal/layout/KkOrderPickRoot';
import { KkOrderPickRow } from './internal/ui/KkOrderPickRow';

export const KkOrderPick = Object.assign(KkOrderPickRoot, {
  Row: KkOrderPickRow,
});
