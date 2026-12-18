import { KkLineItemBody } from './internal/layout/KkLineItemBody';
import { KkLineItemFoot } from './internal/layout/KkLineItemFoot';
import { KkLineItemHead } from './internal/layout/KkLineItemHead';
import { KkLineItemRoot } from './internal/layout/KkLineItemRoot';
import { KkLineItemThumb } from './internal/layout/KkLineItemThumb';
import { KkLineItemMeta } from './internal/ui/KkLineItemMeta';
import { KkLineItemPrice } from './internal/ui/KkLineItemPrice';
import { KkLineItemTitle } from './internal/ui/KkLineItemTitle';

export const KkLineItem = Object.assign(KkLineItemRoot, {
  Thumb: KkLineItemThumb,
  Body: KkLineItemBody,
  Head: KkLineItemHead,
  Title: KkLineItemTitle,
  Meta: KkLineItemMeta,
  Price: KkLineItemPrice,
  Foot: KkLineItemFoot,
});
