import { KkProductCardBody } from './internal/layout/KkProductCardBody';
import { KkProductCardRoot } from './internal/layout/KkProductCardRoot';
import { KkProductCardMeta } from './internal/ui/KkProductCardMeta';
import { KkProductCardName } from './internal/ui/KkProductCardName';
import { KkProductCardPrice } from './internal/ui/KkProductCardPrice';
import { KkProductCardSwatches } from './internal/ui/KkProductCardSwatches';

export const KkProductCard = Object.assign(KkProductCardRoot, {
  Body: KkProductCardBody,
  Name: KkProductCardName,
  Meta: KkProductCardMeta,
  Swatches: KkProductCardSwatches,
  Price: KkProductCardPrice,
});
