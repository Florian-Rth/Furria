import { KkRehearsalStepLayer } from './internal/layout/KkRehearsalStepLayer';
import { KkRehearsalStepPicture } from './internal/layout/KkRehearsalStepPicture';
import { KkRehearsalStepRoot } from './internal/layout/KkRehearsalStepRoot';
import { KkRehearsalStepHead } from './internal/ui/KkRehearsalStepHead';
import { KkRehearsalStepSwap } from './internal/ui/KkRehearsalStepSwap';
import { KkRehearsalStepYou } from './internal/ui/KkRehearsalStepYou';

export type { StepLayerPlace as KkRehearsalStepPlace } from './internal/picture-places';
export type { StepYouState as KkRehearsalStepYouState } from './internal/ui/KkRehearsalStepYou';

export const KkRehearsalStep = Object.assign(KkRehearsalStepRoot, {
  Head: KkRehearsalStepHead,
  Picture: KkRehearsalStepPicture,
  Layer: KkRehearsalStepLayer,
  Swap: KkRehearsalStepSwap,
  You: KkRehearsalStepYou,
});
