import { KkRehearsalLayer } from '../internal/KkRehearsalLayer';
import { KkRehearsalSwap } from '../internal/KkRehearsalSwap';
import { KkRehearsalPracticeCorner } from './internal/layout/KkRehearsalPracticeCorner';
import { KkRehearsalPracticeDock } from './internal/layout/KkRehearsalPracticeDock';
import { KkRehearsalPracticeLine } from './internal/layout/KkRehearsalPracticeLine';
import { KkRehearsalPracticeMenu } from './internal/layout/KkRehearsalPracticeMenu';
import { KkRehearsalPracticePicture } from './internal/layout/KkRehearsalPracticePicture';
import { KkRehearsalPracticeRoot } from './internal/layout/KkRehearsalPracticeRoot';
import { KkRehearsalPracticeStrip } from './internal/layout/KkRehearsalPracticeStrip';
import { KkRehearsalPracticeCounts } from './internal/ui/KkRehearsalPracticeCounts';
import { KkRehearsalPracticeCue } from './internal/ui/KkRehearsalPracticeCue';
import { KkRehearsalPracticeGap } from './internal/ui/KkRehearsalPracticeGap';
import { KkRehearsalPracticeKey } from './internal/ui/KkRehearsalPracticeKey';
import { KkRehearsalPracticeMenuRow } from './internal/ui/KkRehearsalPracticeMenuRow';
import { KkRehearsalPracticePlace } from './internal/ui/KkRehearsalPracticePlace';
import { KkRehearsalPracticePlay } from './internal/ui/KkRehearsalPracticePlay';
import { KkRehearsalPracticeRepeat } from './internal/ui/KkRehearsalPracticeRepeat';
import { KkRehearsalPracticeTempo } from './internal/ui/KkRehearsalPracticeTempo';

export type { RehearsalRouteLink as KkRehearsalPracticeLink } from '../internal/rehearsal-link';
export type { RehearsalLayerPlace as KkRehearsalPracticeLayerPlace } from '../internal/rehearsal-picture';
export type { KkRehearsalPracticeMenuTone } from './internal/ui/KkRehearsalPracticeMenuRow';
export type { KkRehearsalPracticePlaySize } from './internal/ui/KkRehearsalPracticePlay';

export const KkRehearsalPractice = Object.assign(KkRehearsalPracticeRoot, {
  Picture: KkRehearsalPracticePicture,
  Layer: KkRehearsalLayer,
  Swap: KkRehearsalSwap,
  Corner: KkRehearsalPracticeCorner,
  Cue: KkRehearsalPracticeCue,
  Line: KkRehearsalPracticeLine,
  Place: KkRehearsalPracticePlace,
  Gap: KkRehearsalPracticeGap,
  Counts: KkRehearsalPracticeCounts,
  Strip: KkRehearsalPracticeStrip,
  Dock: KkRehearsalPracticeDock,
  Tempo: KkRehearsalPracticeTempo,
  Key: KkRehearsalPracticeKey,
  Play: KkRehearsalPracticePlay,
  Repeat: KkRehearsalPracticeRepeat,
  Menu: KkRehearsalPracticeMenu,
  MenuRow: KkRehearsalPracticeMenuRow,
});
