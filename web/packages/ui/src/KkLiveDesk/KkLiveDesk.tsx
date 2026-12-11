import { KkLiveDeskArea } from './internal/layout/KkLiveDeskArea';
import { KkLiveDeskRoot } from './internal/layout/KkLiveDeskRoot';
import { KkLiveDeskRows } from './internal/layout/KkLiveDeskRows';
import { KkLiveDeskCallChip } from './internal/ui/KkLiveDeskCallChip';
import { KkLiveDeskControls } from './internal/ui/KkLiveDeskControls';
import { KkLiveDeskNext } from './internal/ui/KkLiveDeskNext';
import { KkLiveDeskNow } from './internal/ui/KkLiveDeskNow';
import { KkLiveDeskNowTag } from './internal/ui/KkLiveDeskNowTag';
import { KkLiveDeskOrderBreak } from './internal/ui/KkLiveDeskOrderBreak';
import { KkLiveDeskOrderEnd } from './internal/ui/KkLiveDeskOrderEnd';
import { KkLiveDeskPanel } from './internal/ui/KkLiveDeskPanel';
import { KkLiveDeskRow } from './internal/ui/KkLiveDeskRow';
import { KkLiveDeskStatus } from './internal/ui/KkLiveDeskStatus';

export const KkLiveDesk = Object.assign(KkLiveDeskRoot, {
  Area: KkLiveDeskArea,
  Status: KkLiveDeskStatus,
  Panel: KkLiveDeskPanel,
  Now: KkLiveDeskNow,
  Next: KkLiveDeskNext,
  Controls: KkLiveDeskControls,
  CallChip: KkLiveDeskCallChip,
  NowTag: KkLiveDeskNowTag,
  OrderBreak: KkLiveDeskOrderBreak,
  OrderEnd: KkLiveDeskOrderEnd,
  Rows: KkLiveDeskRows,
  Row: KkLiveDeskRow,
});
