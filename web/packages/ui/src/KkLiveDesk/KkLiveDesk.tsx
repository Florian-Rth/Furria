import { KkLiveDeskArea } from './internal/layout/KkLiveDeskArea';
import { KkLiveDeskRoot } from './internal/layout/KkLiveDeskRoot';
import { KkLiveDeskCallMark } from './internal/ui/KkLiveDeskCallMark';
import { KkLiveDeskControls } from './internal/ui/KkLiveDeskControls';
import { KkLiveDeskFold } from './internal/ui/KkLiveDeskFold';
import { KkLiveDeskMore } from './internal/ui/KkLiveDeskMore';
import { KkLiveDeskNext } from './internal/ui/KkLiveDeskNext';
import { KkLiveDeskNow } from './internal/ui/KkLiveDeskNow';
import { KkLiveDeskNowTag } from './internal/ui/KkLiveDeskNowTag';
import { KkLiveDeskOrderBreak } from './internal/ui/KkLiveDeskOrderBreak';
import { KkLiveDeskOrderEnd } from './internal/ui/KkLiveDeskOrderEnd';
import { KkLiveDeskPanel } from './internal/ui/KkLiveDeskPanel';
import { KkLiveDeskStatus } from './internal/ui/KkLiveDeskStatus';
import { KkLiveDeskTakeOut } from './internal/ui/KkLiveDeskTakeOut';

export const KkLiveDesk = Object.assign(KkLiveDeskRoot, {
  Area: KkLiveDeskArea,
  Status: KkLiveDeskStatus,
  Panel: KkLiveDeskPanel,
  Now: KkLiveDeskNow,
  Next: KkLiveDeskNext,
  Controls: KkLiveDeskControls,
  More: KkLiveDeskMore,
  Fold: KkLiveDeskFold,
  CallMark: KkLiveDeskCallMark,
  TakeOut: KkLiveDeskTakeOut,
  NowTag: KkLiveDeskNowTag,
  OrderBreak: KkLiveDeskOrderBreak,
  OrderEnd: KkLiveDeskOrderEnd,
});
